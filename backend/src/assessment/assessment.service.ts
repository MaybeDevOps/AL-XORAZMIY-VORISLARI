import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AssignmentStatus, CourseStatus, EnrollmentStatus, QuizStatus, SubmissionStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { SubmitAssignmentDto } from './dto/submit-assignment.dto';
import { ReviewAssignmentDto } from './dto/review-assignment.dto';

type Actor = { id: string; role: UserRole };

@Injectable()
export class AssessmentService {
  constructor(private readonly prisma: PrismaService) {}

  async createQuiz(courseId: string, dto: CreateQuizDto, actor: Actor) {
    await this.assertCourseManager(courseId, actor);
    for (const q of dto.questions) {
      if (q.options.length < 2 || q.options.filter(o => o.isCorrect).length !== 1) {
        throw new BadRequestException('Har bir savolda kamida 2 ta variant va aynan bitta to‘g‘ri javob bo‘lishi kerak.');
      }
    }
    return this.prisma.quiz.create({
      data: {
        courseId, title: dto.title, description: dto.description,
        timeLimitSec: dto.timeLimitSec, maxAttempts: dto.maxAttempts ?? 1,
        questions: { create: dto.questions.map((q, index) => ({
          prompt: q.prompt, points: q.points, position: index + 1,
          options: { create: q.options.map(o => ({ text: o.text, isCorrect: o.isCorrect })) },
        })) },
      },
      select: { id: true, title: true, description: true, status: true, courseId: true, createdAt: true },
    });
  }

  async publishQuiz(quizId: string, actor: Actor) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id: quizId }, include: { questions: { include: { options: true } } } });
    if (!quiz) throw new NotFoundException('Test topilmadi.');
    await this.assertCourseManager(quiz.courseId, actor);
    if (!quiz.questions.length || quiz.questions.some(q => q.options.length < 2 || q.options.filter(o => o.isCorrect).length !== 1)) {
      throw new BadRequestException('Testni e’lon qilish uchun barcha savollarni tekshiring.');
    }
    return this.prisma.quiz.update({ where: { id: quizId }, data: { status: QuizStatus.PUBLISHED }, select: { id: true, title: true, status: true } });
  }

  async listQuizzes(courseId: string, userId: string) {
    await this.assertEnrollment(courseId, userId);
    return this.prisma.quiz.findMany({
      where: { courseId, status: QuizStatus.PUBLISHED },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, description: true, timeLimitSec: true, maxAttempts: true,
        questions: { orderBy: { position: 'asc' }, select: { id: true, prompt: true, points: true, position: true,
          options: { select: { id: true, text: true } } } } },
    });
  }

  async submitQuiz(quizId: string, dto: SubmitQuizDto, userId: string) {
    const quiz = await this.prisma.quiz.findFirst({
      where: { id: quizId, status: QuizStatus.PUBLISHED, course: { status: CourseStatus.PUBLISHED } },
      include: { questions: { include: { options: true }, orderBy: { position: 'asc' } } },
    });
    if (!quiz) throw new NotFoundException('Ochiq test topilmadi.');
    await this.assertEnrollment(quiz.courseId, userId);
    if (dto.answers.length !== quiz.questions.length) throw new BadRequestException('Barcha savollarga javob yuborilishi kerak.');
    const questionIds = new Set(quiz.questions.map(q => q.id));
    const submittedIds = dto.answers.map(a => a.questionId);
    if (new Set(submittedIds).size !== submittedIds.length || submittedIds.some(id => !questionIds.has(id))) {
      throw new BadRequestException('Savollar ro‘yxati noto‘g‘ri yoki takrorlangan.');
    }
    const attempts = await this.prisma.quizAttempt.count({ where: { quizId, userId } });
    if (attempts >= quiz.maxAttempts) throw new ConflictException('Test urinishlari limiti tugagan.');
    let score = 0;
    let maxScore = 0;
    const answerRows = dto.answers.map(answer => {
      const question = quiz.questions.find(q => q.id === answer.questionId)!;
      const option = question.options.find(o => o.id === answer.optionId);
      if (!option) throw new BadRequestException('Tanlangan javob ushbu savolga tegishli emas.');
      const correct = option.isCorrect;
      maxScore += question.points;
      if (correct) score += question.points;
      return { questionId: question.id, selectedOptionId: option.id, isCorrect: correct, awardedPoints: correct ? question.points : 0 };
    });
    const attempt = await this.prisma.quizAttempt.create({
      data: { quizId, userId, score, maxScore, answers: { create: answerRows } },
      select: { id: true, score: true, maxScore: true, startedAt: true, submittedAt: true },
    });
    return { ...attempt, percentage: maxScore ? Math.round((score / maxScore) * 100) : 0 };
  }

  async myQuizAttempts(quizId: string, userId: string) {
    return this.prisma.quizAttempt.findMany({
      where: { quizId, userId }, orderBy: { submittedAt: 'desc' },
      select: { id: true, score: true, maxScore: true, startedAt: true, submittedAt: true },
    });
  }

  async createAssignment(courseId: string, dto: CreateAssignmentDto, actor: Actor) {
    await this.assertCourseManager(courseId, actor);
    return this.prisma.assignment.create({
      data: { courseId, title: dto.title, instructions: dto.instructions, dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined, maxPoints: dto.maxPoints ?? 100 },
      select: { id: true, courseId: true, title: true, status: true, dueAt: true, maxPoints: true },
    });
  }

  async publishAssignment(assignmentId: string, actor: Actor) {
    const assignment = await this.prisma.assignment.findUnique({ where: { id: assignmentId } });
    if (!assignment) throw new NotFoundException('Topshiriq topilmadi.');
    await this.assertCourseManager(assignment.courseId, actor);
    return this.prisma.assignment.update({ where: { id: assignmentId }, data: { status: AssignmentStatus.PUBLISHED }, select: { id: true, title: true, status: true } });
  }

  async listAssignments(courseId: string, userId: string) {
    await this.assertEnrollment(courseId, userId);
    return this.prisma.assignment.findMany({
      where: { courseId, status: AssignmentStatus.PUBLISHED },
      orderBy: { dueAt: 'asc' },
      select: { id: true, title: true, instructions: true, dueAt: true, maxPoints: true,
        submissions: { where: { userId }, select: { id: true, status: true, grade: true, feedback: true, submittedAt: true } } },
    });
  }

  async submitAssignment(assignmentId: string, dto: SubmitAssignmentDto, userId: string) {
    const assignment = await this.prisma.assignment.findFirst({ where: { id: assignmentId, status: AssignmentStatus.PUBLISHED } });
    if (!assignment) throw new NotFoundException('Ochiq topshiriq topilmadi.');
    await this.assertEnrollment(assignment.courseId, userId);
    if (assignment.dueAt && assignment.dueAt < new Date()) throw new ConflictException('Topshirish muddati tugagan.');
    const existing = await this.prisma.assignmentSubmission.findUnique({ where: { assignmentId_userId: { assignmentId, userId } } });
    if (existing?.status === SubmissionStatus.REVIEWED) throw new ConflictException('Tekshirilgan topshiriqni qayta yuborib bo‘lmaydi.');
    return this.prisma.assignmentSubmission.upsert({
      where: { assignmentId_userId: { assignmentId, userId } },
      create: { assignmentId, userId, content: dto.content, attachmentUrl: dto.attachmentUrl },
      update: { content: dto.content, attachmentUrl: dto.attachmentUrl, submittedAt: new Date() },
      select: { id: true, assignmentId: true, status: true, submittedAt: true },
    });
  }

  async listSubmissions(assignmentId: string, actor: Actor) {
    const assignment = await this.prisma.assignment.findUnique({ where: { id: assignmentId } });
    if (!assignment) throw new NotFoundException('Topshiriq topilmadi.');
    await this.assertCourseManager(assignment.courseId, actor);
    return this.prisma.assignmentSubmission.findMany({
      where: { assignmentId }, orderBy: { submittedAt: 'asc' },
      select: { id: true, content: true, attachmentUrl: true, status: true, grade: true, feedback: true, submittedAt: true,
        user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  async reviewSubmission(submissionId: string, dto: ReviewAssignmentDto, actor: Actor) {
    const submission = await this.prisma.assignmentSubmission.findUnique({ where: { id: submissionId }, include: { assignment: true } });
    if (!submission) throw new NotFoundException('Yuborilgan ish topilmadi.');
    await this.assertCourseManager(submission.assignment.courseId, actor);
    if (dto.grade > submission.assignment.maxPoints) throw new BadRequestException('Baho maksimal balldan yuqori bo‘lishi mumkin emas.');
    return this.prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: { grade: dto.grade, feedback: dto.feedback, status: SubmissionStatus.REVIEWED, reviewedAt: new Date(), reviewerId: actor.id },
      select: { id: true, grade: true, feedback: true, status: true, reviewedAt: true },
    });
  }

  private async assertEnrollment(courseId: string, userId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } }, select: { status: true } });
    if (!enrollment || (enrollment.status !== EnrollmentStatus.ACTIVE && enrollment.status !== EnrollmentStatus.COMPLETED)) {
      throw new ForbiddenException('Bu materialni ko‘rish uchun kursga yozilgan bo‘lishingiz kerak.');
    }
  }

  private async assertCourseManager(courseId: string, actor: Actor) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId }, select: { creatorId: true } });
    if (!course) throw new NotFoundException('Kurs topilmadi.');
    if (actor.role !== UserRole.ADMIN && course.creatorId !== actor.id) throw new ForbiddenException('Bu kursni boshqarish huquqi mavjud emas.');
  }
}
