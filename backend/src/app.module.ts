import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { CoursesModule } from './courses/courses.module';
import { LearningModule } from './learning/learning.module';

@Module({
  imports: [DatabaseModule, AuthModule, CoursesModule, LearningModule, HealthModule],
})
export class AppModule {}
