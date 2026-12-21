import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UserRole, UserStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { BootstrapAdminDto } from './dto/bootstrap-admin.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterDto) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Bu elektron pochta allaqachon ro‘yxatdan o‘tgan.');
    }

    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
    });

    const role = input.accountType === 'TEACHER' ? UserRole.TEACHER : UserRole.STUDENT;
    const localDevelopment = process.env.NODE_ENV === 'development';

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        role,
        status: localDevelopment ? UserStatus.ACTIVE : UserStatus.PENDING,
        emailVerifiedAt: localDevelopment ? new Date() : undefined,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    return {
      user,
      message: localDevelopment
        ? 'Hisob yaratildi. Endi tizimga kirishingiz mumkin.'
        : 'Hisob yaratildi va administrator tasdig‘ini kutmoqda.',
    };
  }

  async bootstrapAdmin(input: BootstrapAdminDto) {
    const expectedToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
    if (!expectedToken || expectedToken.length < 32) {
      throw new ForbiddenException('Administratorni sozlash serverda yoqilmagan.');
    }
    const expected = Buffer.from(expectedToken);
    const supplied = Buffer.from(input.bootstrapToken);
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
      throw new ForbiddenException('Bootstrap token noto‘g‘ri.');
    }

    const existingAdmin = await this.prisma.user.findFirst({
      where: { role: UserRole.ADMIN },
      select: { id: true },
    });
    if (existingAdmin) {
      throw new ConflictException('Administrator hisobi allaqachon mavjud.');
    }

    const email = input.email.trim().toLowerCase();
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: new Date(),
      },
      select: { id: true, email: true, firstName: true, lastName: true, role: true },
    });
    return { user, message: 'Administrator hisobi xavfsiz yaratildi.' };
  }

  async login(input: LoginDto) {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !(await argon2.verify(user.passwordHash, input.password))) {
      throw new UnauthorizedException('Elektron pochta yoki parol noto‘g‘ri.');
    }

    if (user.status !== UserStatus.ACTIVE || !user.emailVerifiedAt) {
      throw new UnauthorizedException('Hisob hali faollashtirilmagan.');
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async getSafeUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
      },
    });

    if (!user || user.status !== UserStatus.ACTIVE || !user.emailVerifiedAt) {
      throw new UnauthorizedException('Hisob faol emas.');
    }

    return user;
  }
}
