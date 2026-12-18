import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LearningEventStatus, Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

type Actor = { id: string; role: UserRole };

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  listPublished() {
    const now = new Date();
    return this.prisma.learningEvent.findMany({
      where: {
        OR: [
          { status: LearningEventStatus.PUBLISHED },
          { status: LearningEventStatus.SCHEDULED, scheduledAt: { lte: now } },
        ],
      },
      orderBy: [{ scheduledAt: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        type: true,
        title: true,
        description: true,
        slides: true,
        scheduledAt: true,
        creator: { select: { firstName: true, lastName: true } },
      },
    });
  }

  listMine(actor: Actor) {
    return this.prisma.learningEvent.findMany({
      where: actor.role === UserRole.ADMIN ? {} : { creatorId: actor.id },
      orderBy: { updatedAt: 'desc' },
    });
  }

  create(input: CreateEventDto, actor: Actor) {
    return this.prisma.learningEvent.create({
      data: {
        type: input.type,
        title: input.title.trim(),
        description: input.description.trim(),
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
        status: input.scheduledAt ? LearningEventStatus.SCHEDULED : LearningEventStatus.DRAFT,
        slides: input.slides as Prisma.InputJsonValue | undefined,
        creatorId: actor.id,
      },
    });
  }

  async update(eventId: string, input: UpdateEventDto, actor: Actor) {
    await this.assertCanManage(eventId, actor);
    const { scheduledAt, ...rest } = input;
    return this.prisma.learningEvent.update({
      where: { id: eventId },
      data: {
        ...rest,
        ...(scheduledAt !== undefined ? { scheduledAt: new Date(scheduledAt) } : {}),
        ...(rest.slides !== undefined ? { slides: rest.slides as Prisma.InputJsonValue } : {}),
      },
    });
  }

  async publish(eventId: string, actor: Actor) {
    await this.assertCanManage(eventId, actor);
    return this.prisma.learningEvent.update({
      where: { id: eventId },
      data: { status: LearningEventStatus.PUBLISHED },
    });
  }

  async schedule(eventId: string, scheduledAt: string, actor: Actor) {
    await this.assertCanManage(eventId, actor);
    return this.prisma.learningEvent.update({
      where: { id: eventId },
      data: {
        scheduledAt: new Date(scheduledAt),
        status: LearningEventStatus.SCHEDULED,
      },
    });
  }

  private async assertCanManage(eventId: string, actor: Actor) {
    const event = await this.prisma.learningEvent.findUnique({
      where: { id: eventId },
      select: { creatorId: true },
    });
    if (!event) throw new NotFoundException('Tadbir topilmadi.');
    if (actor.role !== UserRole.ADMIN && event.creatorId !== actor.id) {
      throw new ForbiddenException('Bu tadbirni boshqarish huquqi mavjud emas.');
    }
  }
}
