import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class SubmitAssignmentDto {
  @IsString() @MinLength(5) @MaxLength(30000)
  content!: string;
  @IsOptional() @IsString() @MaxLength(2048)
  attachmentUrl?: string;
}
