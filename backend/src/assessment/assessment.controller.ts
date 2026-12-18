import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AssessmentService } from './assessment.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { SubmitAssignmentDto } from './dto/submit-assignment.dto';
import { ReviewAssignmentDto } from './dto/review-assignment.dto';

type UserRequest = Request & { user: { id: string; role: UserRole } };

@Controller()
@UseGuards(JwtAuthGuard)
export class AssessmentController {
  constructor(private readonly assessment: AssessmentService) {}

  @Post('courses/:courseId/quizzes')
  @UseGuards(RolesGuard) @Roles(UserRole.TEACHER, UserRole.ADMIN)
  createQuiz(@Param('courseId') courseId: string, @Body() dto: CreateQuizDto, @Req() req: UserRequest) {
    return this.assessment.createQuiz(courseId, dto, req.user);
  }

  @Post('quizzes/:quizId/publish')
  @UseGuards(RolesGuard) @Roles(UserRole.TEACHER, UserRole.ADMIN)
  publishQuiz(@Param('quizId') id: string, @Req() req: UserRequest) {
    return this.assessment.publishQuiz(id, req.user);
  }

  @Get('courses/:courseId/quizzes')
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN) @UseGuards(RolesGuard)
  listQuizzes(@Param('courseId') id: string, @Req() req: UserRequest) {
    return this.assessment.listQuizzes(id, req.user.id);
  }

  @Post('quizzes/:quizId/attempts')
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN) @UseGuards(RolesGuard)
  submitQuiz(@Param('quizId') id: string, @Body() dto: SubmitQuizDto, @Req() req: UserRequest) {
    return this.assessment.submitQuiz(id, dto, req.user.id);
  }

  @Get('quizzes/:quizId/attempts/me')
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN) @UseGuards(RolesGuard)
  myAttempts(@Param('quizId') id: string, @Req() req: UserRequest) {
    return this.assessment.myQuizAttempts(id, req.user.id);
  }

  @Post('courses/:courseId/assignments')
  @UseGuards(RolesGuard) @Roles(UserRole.TEACHER, UserRole.ADMIN)
  createAssignment(@Param('courseId') id: string, @Body() dto: CreateAssignmentDto, @Req() req: UserRequest) {
    return this.assessment.createAssignment(id, dto, req.user);
  }

  @Post('assignments/:assignmentId/publish')
  @UseGuards(RolesGuard) @Roles(UserRole.TEACHER, UserRole.ADMIN)
  publishAssignment(@Param('assignmentId') id: string, @Req() req: UserRequest) {
    return this.assessment.publishAssignment(id, req.user);
  }

  @Get('courses/:courseId/assignments')
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN) @UseGuards(RolesGuard)
  listAssignments(@Param('courseId') id: string, @Req() req: UserRequest) {
    return this.assessment.listAssignments(id, req.user.id);
  }

  @Post('assignments/:assignmentId/submissions')
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN) @UseGuards(RolesGuard)
  submitAssignment(@Param('assignmentId') id: string, @Body() dto: SubmitAssignmentDto, @Req() req: UserRequest) {
    return this.assessment.submitAssignment(id, dto, req.user.id);
  }

  @Get('assignments/:assignmentId/submissions')
  @UseGuards(RolesGuard) @Roles(UserRole.TEACHER, UserRole.ADMIN)
  submissions(@Param('assignmentId') id: string, @Req() req: UserRequest) {
    return this.assessment.listSubmissions(id, req.user);
  }

  @Post('submissions/:submissionId/review')
  @UseGuards(RolesGuard) @Roles(UserRole.TEACHER, UserRole.ADMIN)
  review(@Param('submissionId') id: string, @Body() dto: ReviewAssignmentDto, @Req() req: UserRequest) {
    return this.assessment.reviewSubmission(id, dto, req.user);
  }
}
