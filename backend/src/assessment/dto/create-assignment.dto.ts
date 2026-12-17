import { IsDateString, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateAssignmentDto {
  @IsString() @MinLength(3) @MaxLength(180)
  title!: string;
  @IsString() @MinLength(10) @MaxLength(30000)
  instructions!: string;
  @IsOptional() @IsDateString()
  dueAt?: string;
  @IsOptional() @IsInt() @Min(1) @Max(10000)
  maxPoints?: number;
}
