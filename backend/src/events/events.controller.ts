import {
  Body,
  Controller,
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
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventsService } from './events.service';

type UserRequest = Request & { user: { id: string; role: UserRole } };

@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get('public')
  listPublished() {
    return this.events.listPublished();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Get('mine')
  listMine(@Req() request: UserRequest) {
    return this.events.listMine(request.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Post()
  create(@Body() body: CreateEventDto, @Req() request: UserRequest) {
    return this.events.create(body, request.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateEventDto,
    @Req() request: UserRequest,
  ) {
    return this.events.update(id, body, request.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Patch(':id/publish')
  publish(@Param('id') id: string, @Req() request: UserRequest) {
    return this.events.publish(id, request.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @Patch(':id/schedule')
  schedule(
    @Param('id') id: string,
    @Body('scheduledAt') scheduledAt: string,
    @Req() request: UserRequest,
  ) {
    return this.events.schedule(id, scheduledAt, request.user);
  }
}
