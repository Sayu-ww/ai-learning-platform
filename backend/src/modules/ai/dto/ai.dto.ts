import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class AIMessageDto {
  @IsEnum(['user', 'assistant'])
  role: 'user' | 'assistant';

  @IsString()
  @MaxLength(50000)
  content: string;
}

export class AIChatRequestDto {
  @IsOptional()
  @IsUUID()
  roomId?: string;

  @IsString()
  @MaxLength(255)
  model: string;

  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => AIMessageDto)
  messages: AIMessageDto[];

  @IsOptional()
  @IsString()
  @MaxLength(150000)
  context?: string;
}

export class UpdateOrganizationAISettingsDto {
  @IsBoolean()
  enabled: boolean;

  @IsEnum(['platform', 'byok'])
  billingMode: 'platform' | 'byok';

  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(255, { each: true })
  allowedModels: string[];

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  providerApiKey?: string;

  @IsOptional()
  @IsBoolean()
  clearProviderApiKey?: boolean;
}

export class UpdateRoomAISettingsDto {
  @IsBoolean()
  enabled: boolean;
}

export class UpdateRoomAIUserAccessDto {
  @IsUUID()
  userId: string;

  @IsBoolean()
  enabled: boolean;
}
