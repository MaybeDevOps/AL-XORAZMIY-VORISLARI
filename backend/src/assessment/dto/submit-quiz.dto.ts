import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsString, ValidateNested } from 'class-validator';

class QuizAnswerInput {
  @IsString()
  questionId!: string;

  @IsString()
  optionId!: string;
}

export class SubmitQuizDto {
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => QuizAnswerInput)
  answers!: QuizAnswerInput[];
}
