import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;
}

export class UpdateCourseDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  sequential?: boolean;
}

export class CreateCourseTopicDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  order?: number;
}

export class UpdateCourseTopicDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  order?: number;
}

export class CreateLessonDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsUUID()
  topicId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsEnum(['text', 'video', 'file', 'link', 'room'])
  materialType: 'text' | 'video' | 'file' | 'link' | 'room';

  @IsOptional()
  @IsString()
  @MaxLength(50000)
  content?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  url?: string;

  @IsOptional()
  @IsUUID()
  videoId?: string;

  @IsOptional()
  @IsUUID()
  fileId?: string;

  @IsOptional()
  @IsUUID()
  roomId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  order?: number;

  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresReview?: boolean;
}

export class UpdateLessonDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsUUID()
  topicId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsEnum(['text', 'video', 'file', 'link', 'room'])
  materialType?: 'text' | 'video' | 'file' | 'link' | 'room';

  @IsOptional()
  @IsString()
  @MaxLength(50000)
  content?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  url?: string;

  @IsOptional()
  @IsUUID()
  videoId?: string | null;

  @IsOptional()
  @IsUUID()
  fileId?: string | null;

  @IsOptional()
  @IsUUID()
  roomId?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  order?: number;

  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresReview?: boolean;
}

export class AssignCourseDto {
  @IsUUID()
  userId: string;
}

export class UpdateOwnProgressDto {
  @IsEnum(['in_progress', 'review', 'completed'])
  status: 'in_progress' | 'review' | 'completed';

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  lastPosition?: number;
}

export class ReviewProgressDto {
  @IsEnum(['not_started', 'in_progress', 'review', 'completed', 'needs_repeat'])
  status: 'not_started' | 'in_progress' | 'review' | 'completed' | 'needs_repeat';

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  feedback?: string;
}
