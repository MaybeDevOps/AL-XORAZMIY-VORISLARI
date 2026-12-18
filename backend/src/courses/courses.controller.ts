import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CoursesService } from './courses.service';

type UserRequest = Request & {
  user: { id: string; email: string; role: UserRole };
};

@Controller('courses')
export class CoursesController {
  constructor(private readonly courses: CoursesService) {}

  @Get()
  listPublished() {
    return this.courses.listPublished();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Get('mine')
  listMine(@Req() request: UserRequest) {
    return this.courses.listMine(request.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Get(':id/content')
  getManageableCourse(@Param('id') id: string, @Req() request: UserRequest) {
    return this.courses.getManageableCourse(id, request.user);
  }

  @Get(':slug')
  getPublished(@Param('slug') slug: string) {
    return this.courses.getPublishedBySlug(slug);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Post()
  create(@Body() body: CreateCourseDto, @Req() request: UserRequest) {
    return this.courses.create(body, request.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateCourseDto,
    @Req() request: UserRequest,
  ) {
    return this.courses.update(id, body, request.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string, @Req() request: UserRequest) {
    return this.courses.remove(id, request.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Patch(':id/publish')
  publish(@Param('id') id: string, @Req() request: UserRequest) {
    return this.courses.publish(id, request.user);
  }
}
