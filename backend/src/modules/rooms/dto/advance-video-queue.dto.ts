import { IsOptional, IsString } from 'class-validator';

export class AdvanceVideoQueueDto {
  @IsOptional()
  @IsString()
  currentVideoId: string | null;
}
