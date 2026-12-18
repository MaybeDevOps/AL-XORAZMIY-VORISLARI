import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class ReviewAssignmentDto {
  @IsNumber() @Min(0)
  grade!: number;
  @IsOptional() @IsString() @MaxLength(10000)
  feedback?: string;
}
