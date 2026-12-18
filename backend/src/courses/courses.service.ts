import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CourseStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  listPublished() {
    return this.prisma.course.findMany({
      where: { status: CourseStatus.PUBLISHED },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        coverImageUrl: true,
        priceUzs: true,
        createdAt: true,
        _count: { select: { modules: true, enrollments: true } },
      },
    });
  }

  listMine(actor: { id: string; role: UserRole }) {
    return this.prisma.course.findMany({
      where: actor.role === UserRole.ADMIN ? {} : { creatorId: actor.id },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        coverImageUrl: true,
        priceUzs: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { modules: true, enrollments: true } },
      },
    });
  }

  async getManageableCourse(courseId: string, actor: { id: string; role: UserRole }) {
    await this.assertCanManage(courseId, actor);
    return this.prisma.course.findUniqueOrThrow({
      where: { id: courseId },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        priceUzs: true,
        status: true,
        modules: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            position: true,
            lessons: {
              orderBy: { position: 'asc' },
              select: {
                id: true,
                title: true,
                content: true,
                videoUrl: true,
                position: true,
                isPublished: true,
              },
            },
          },
        },
      },
    });
  }

  async getPublishedBySlug(slug: string) {
    const course = await this.prisma.course.findFirst({
      where: { slug, status: CourseStatus.PUBLISHED },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        coverImageUrl: true,
        priceUzs: true,
        modules: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            position: true,
            lessons: {
              where: { isPublished: true },
              orderBy: { position: 'asc' },
              select: { id: true, title: true, position: true },
            },
          },
        },
      },
    });

    if (!course) throw new NotFoundException('Kurs topilmadi.');
    return course;
  }

  create(input: CreateCourseDto, creatorId: string) {
    return this.prisma.course.create({
      data: {
        ...input,
        creatorId,
        status: CourseStatus.DRAFT,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        status: true,
        creatorId: true,
        createdAt: true,
      },
    });
  }

  async publish(courseId: string, actor: { id: string; role: UserRole }) {
    await this.assertCanManage(courseId, actor);
    const publishedLessonCount = await this.prisma.lesson.count({
      where: { isPublished: true, module: { courseId } },
    });
    if (publishedLessonCount === 0) {
      throw new BadRequestException('E’lon qilishdan oldin kamida bitta ochiq dars yarating.');
    }
    return this.prisma.course.update({
      where: { id: courseId },
      data: { status: CourseStatus.PUBLISHED },
      select: { id: true, title: true, slug: true, status: true, updatedAt: true },
    });
  }

  async update(
    courseId: string,
    input: UpdateCourseDto,
    actor: { id: string; role: UserRole },
  ) {
    await this.assertCanManage(courseId, actor);
    return this.prisma.course.update({
      where: { id: courseId },
      data: input,
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        status: true,
        updatedAt: true,
      },
    });
  }

  async remove(
    courseId: string,
    actor: { id: string; role: UserRole },
  ) {
    await this.assertCanManage(courseId, actor);
    await this.prisma.course.delete({ where: { id: courseId } });
    return { message: 'Kurs o‘chirildi.' };
  }

  private async assertCanManage(
    courseId: string,
    actor: { id: string; role: UserRole },
  ) {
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
