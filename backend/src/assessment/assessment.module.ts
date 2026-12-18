import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AssessmentController } from './assessment.controller';
import { AssessmentService } from './assessment.service';

@Module({
  imports: [AuthModule],
  controllers: [AssessmentController],
  providers: [AssessmentService, JwtAuthGuard, RolesGuard],
})
export class AssessmentModule {}
