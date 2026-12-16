import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CourseStatus,
  EnrollmentStatus,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

type Actor = { id: string; role: UserRole };

@Injectable()
export class LearningService {
  constructor(private readonly prisma: PrismaService) {}

  async createModule(courseId: string, input: CreateModuleDto, actor: Actor) {
    await this.assertCourseManager(courseId, actor);
    return this.prisma.courseModule.create({
      data: { ...input, courseId },
      select: { id: true, title: true, description: true, position: true, courseId: true, createdAt: true },
    });
  }

  async updateModule(moduleId: string, input: UpdateModuleDto, actor: Actor) {
    const module = await this.prisma.courseModule.findUnique({
      where: { id: moduleId },
      select: { id: true, courseId: true },
    });
    if (!module) throw new NotFoundException('Modul topilmadi.');
    await this.assertCourseManager(module.courseId, actor);
    return this.prisma.courseModule.update({
      where: { id: moduleId },
      data: input,
      select: { id: true, title: true, description: true, position: true, courseId: true, updatedAt: true },
    });
  }

  async deleteModule(moduleId: string, actor: Actor) {
    const module = await this.prisma.courseModule.findUnique({
      where: { id: moduleId },
      select: { id: true, courseId: true },
    });
    if (!module) throw new NotFoundException('Modul topilmadi.');
    await this.assertCourseManager(module.courseId, actor);
    await this.prisma.courseModule.delete({ where: { id: moduleId } });
    return { message: 'Modul va uning darslari o‘chirildi.' };
  }

  async createLesson(moduleId: string, input: CreateLessonDto, actor: Actor) {
    const module = await this.prisma.courseModule.findUnique({
      where: { id: moduleId },
      select: { id: true, courseId: true },
    });
    if (!module) throw new NotFoundException('Modul topilmadi.');
    await this.assertCourseManager(module.courseId, actor);
    return this.prisma.lesson.create({
      data: { ...input, moduleId, isPublished: input.isPublished ?? false },
      select: { id: true, title: true, content: true, videoUrl: true, position: true, isPublished: true, moduleId: true },
    });
  }

  async updateLesson(lessonId: string, input: UpdateLessonDto, actor: Actor) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, module: { select: { courseId: true } } },
    });
    if (!lesson) throw new NotFoundException('Dars topilmadi.');
    await this.assertCourseManager(lesson.module.courseId, actor);
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: input,
      select: { id: true, title: true, content: true, videoUrl: true, position: true, isPublished: true, updatedAt: true },
    });
  }

  async deleteLesson(lessonId: string, actor: Actor) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, module: { select: { courseId: true } } },
    });
    if (!lesson) throw new NotFoundException('Dars topilmadi.');
    await this.assertCourseManager(lesson.module.courseId, actor);
    await this.prisma.lesson.delete({ where: { id: lessonId } });
    return { message: 'Dars o‘chirildi.' };
  }

  async enroll(courseId: string, userId: string) {
    const course = await this.prisma.course.findFirst({
      where: { id: courseId, status: CourseStatus.PUBLISHED },
      select: { id: true },
    });
    if (!course) throw new NotFoundException('Ochiq kurs topilmadi.');
    const existing = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (existing?.status === EnrollmentStatus.ACTIVE || existing?.status === EnrollmentStatus.COMPLETED) {
      throw new ConflictException('Siz ushbu kursga avval yozilgansiz.');
    }
    if (existing) {
      return this.prisma.enrollment.update({
        where: { id: existing.id },
        data: { status: EnrollmentStatus.ACTIVE, enrolledAt: new Date(), completedAt: null },
        select: { id: true, courseId: true, status: true, enrolledAt: true },
      });
    }
    return this.prisma.enrollment.create({
      data: { userId, courseId },
      select: { id: true, courseId: true, status: true, enrolledAt: true },
    });
  }

  listMyEnrollments(userId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId, status: { in: [EnrollmentStatus.ACTIVE, EnrollmentStatus.COMPLETED] } },
      orderBy: { enrolledAt: 'desc' },
      select: {
        id: true, status: true, enrolledAt: true, completedAt: true,
        course: {
          select: {
            id: true, title: true, slug: true, coverImageUrl: true,
            modules: { select: { lessons: { where: { isPublished: true }, select: { id: true } } } },
          },
        },
      },
    });
  }

  async completeLesson(lessonId: string, userId: string) {
    const lesson = await this.prisma.lesson.findFirst({
      where: { id: lessonId, isPublished: true, module: { course: { status: CourseStatus.PUBLISHED } } },
      select: { id: true, module: { select: { courseId: true } } },
    });
    if (!lesson) throw new NotFoundException('Ochiq dars topilmadi.');
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: lesson.module.courseId } },
      select: { id: true, status: true },
    });
    if (!enrollment || enrollment.status === EnrollmentStatus.CANCELLED) {
      throw new ForbiddenException('Darsni yakunlash uchun kursga yozilish kerak.');
    }

    const progress = await this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId },
      update: {},
      select: { id: true, lessonId: true, completedAt: true },
    });

    const [total, completed] = await Promise.all([
      this.prisma.lesson.count({
        where: { isPublished: true, module: { courseId: lesson.module.courseId } },
      }),
      this.prisma.lessonProgress.count({
        where: { userId, lesson: { isPublished: true, module: { courseId: lesson.module.courseId } } },
      }),
    ]);

    if (total > 0 && completed >= total) {
      await this.prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { status: EnrollmentStatus.COMPLETED, completedAt: new Date() },
      });
    }
    return { ...progress, courseProgress: total === 0 ? 0 : Math.round((completed / total) * 100) };
  }

  listMyProgress(userId: string) {
    return this.prisma.lessonProgress.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      select: {
        lessonId: true, completedAt: true,
        lesson: { select: { title: true, module: { select: { title: true, course: { select: { id: true, title: true, slug: true } } } } } },
      },
    });
  }

  private async assertCourseManager(courseId: string, actor: Actor) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, creatorId: true },
    });
    if (!course) throw new NotFoundException('Kurs topilmadi.');
    if (actor.role !== UserRole.ADMIN && course.creatorId !== actor.id) {
      throw new ForbiddenException('Bu kursni boshqarish huquqi mavjud emas.');
    }
  }
}
