import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const ROOM_TOOL_IDS = [
  'video',
  'whiteboard',
  'code',
  'chats',
  'participants',
  'voice',
  'queue',
] as const;

export class CreateOrganizationDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  branchName?: string;
}

export class UpdateOrganizationDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name: string;
}

export class CreateBranchDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name: string;

  @IsOptional()
  @IsBoolean()
  joinRequiresApproval?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsIn(ROOM_TOOL_IDS, { each: true })
  enabledTools?: string[];
}

export class UpdateBranchDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @IsBoolean()
  joinRequiresApproval?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsIn(ROOM_TOOL_IDS, { each: true })
  enabledTools?: string[];
}

export class CreateJoinCodeDto {
  @IsInt()
  @Min(1)
  @Max(90)
  expiresInDays: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  maxUses?: number;

  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean;
}

export class JoinOrganizationDto {
  @IsString()
  @MinLength(8)
  @MaxLength(32)
  code: string;
}

export class UpdateMemberRoleDto {
  @IsIn(['teacher', 'student'])
  role: 'teacher' | 'student';
}

export class ReviewMembershipDto {
  @IsBoolean()
  approved: boolean;
}
