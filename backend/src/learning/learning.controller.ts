import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LearningService } from './learning.service';

type UserRequest = Request & { user: { id: string; role: UserRole } };

@Controller()
@UseGuards(JwtAuthGuard)
export class LearningController {
  constructor(private readonly learning: LearningService) {}

  @Get('me/enrollments')
  myEnrollments(@Req() request: UserRequest) {
    return this.learning.listMyEnrollments(request.user.id);
  }

  @Get('me/progress')
  myProgress(@Req() request: UserRequest) {
    return this.learning.listMyProgress(request.user.id);
  }

  @Get('courses/:courseId/learning')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  enrolledCourse(@Param('courseId') courseId: string, @Req() request: UserRequest) {
    return this.learning.getEnrolledCourse(courseId, request.user.id);
  }

  @Post('courses/:courseId/enroll')
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN)
  @UseGuards(RolesGuard)
  enroll(@Param('courseId') courseId: string, @Req() request: UserRequest) {
    return this.learning.enroll(courseId, request.user.id);
  }

  @Post('lessons/:lessonId/complete')
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN)
  @UseGuards(RolesGuard)
  completeLesson(@Param('lessonId') lessonId: string, @Req() request: UserRequest) {
    return this.learning.completeLesson(lessonId, request.user.id);
  }

  @Get('courses/:courseId/progress')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  courseProgress(@Param('courseId') courseId: string, @Req() request: UserRequest) {
    return this.learning.listCourseProgress(courseId, request.user);
  }

  @Post('courses/:courseId/modules')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  createModule(@Param('courseId') courseId: string, @Body() body: CreateModuleDto, @Req() request: UserRequest) {
    return this.learning.createModule(courseId, body, request.user);
  }

  @Patch('modules/:moduleId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  updateModule(@Param('moduleId') moduleId: string, @Body() body: UpdateModuleDto, @Req() request: UserRequest) {
    return this.learning.updateModule(moduleId, body, request.user);
  }

  @Delete('modules/:moduleId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  deleteModule(@Param('moduleId') moduleId: string, @Req() request: UserRequest) {
    return this.learning.deleteModule(moduleId, request.user);
  }

  @Post('modules/:moduleId/lessons')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  createLesson(@Param('moduleId') moduleId: string, @Body() body: CreateLessonDto, @Req() request: UserRequest) {
    return this.learning.createLesson(moduleId, body, request.user);
  }

  @Patch('lessons/:lessonId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  updateLesson(@Param('lessonId') lessonId: string, @Body() body: UpdateLessonDto, @Req() request: UserRequest) {
    return this.learning.updateLesson(lessonId, body, request.user);
  }

  @Delete('lessons/:lessonId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  deleteLesson(@Param('lessonId') lessonId: string, @Req() request: UserRequest) {
    return this.learning.deleteLesson(lessonId, request.user);
  }
}
