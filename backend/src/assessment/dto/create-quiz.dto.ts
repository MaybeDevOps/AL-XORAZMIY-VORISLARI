import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';

class QuizOptionInput {
  @IsString() @MinLength(1) @MaxLength(1000)
  text!: string;

  @IsBoolean()
  isCorrect!: boolean;
}

class QuizQuestionInput {
  @IsString() @MinLength(3) @MaxLength(5000)
  prompt!: string;

  @IsInt() @Min(1) @Max(100)
  points!: number;

  @IsArray() @ArrayMinSize(2) @ValidateNested({ each: true }) @Type(() => QuizOptionInput)
  options!: QuizOptionInput[];
}

export class CreateQuizDto {
  @IsString() @MinLength(3) @MaxLength(180)
  title!: string;

  @IsOptional() @IsString() @MaxLength(5000)
  description?: string;

  @IsOptional() @IsInt() @Min(30) @Max(14400)
  timeLimitSec?: number;

  @IsOptional() @IsInt() @Min(1) @Max(20)
  maxAttempts?: number;

  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => QuizQuestionInput)
  questions!: QuizQuestionInput[];
}
