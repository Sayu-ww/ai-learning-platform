import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { and, count, eq, gte, isNull } from 'drizzle-orm';
import { DATABASE_CONNECTION, type Database } from '@database/database.module';
import * as schema from '@database/schemas';
import type {
  AIChatRequestDto,
  UpdateOrganizationAISettingsDto,
  UpdateRoomAISettingsDto,
  UpdateRoomAIUserAccessDto,
} from './dto/ai.dto';

interface AvailableModel {
  id: string;
  name: string;
}

@Injectable()
export class AIService {
  private catalogCache: { expiresAt: number; models: AvailableModel[] } | null = null;

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Database,
    private readonly config: ConfigService,
  ) {}

  async listModels(userId: string, roomId?: string) {
    const models = await this.getPlatformCatalog();
    if (!roomId) return models;

    const room = await this.assertRoomParticipant(userId, roomId);
    if (!room.branchId) return models;
    const access = await this.getOrganizationAIAccess(room.branchId, userId, roomId);
    if (!access.settings?.enabled || !access.userEnabled || access.roomEnabled === false) return [];
    return models.filter(({ id }) => access.settings?.allowedModels.includes(id));
  }

  async getOrganizationSettings(userId: string, organizationId: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [settings] = await this.db
      .select()
      .from(schema.organizationAiSettings)
      .where(eq(schema.organizationAiSettings.organizationId, organizationId))
      .limit(1);
    const usage = settings ? await this.countMonthlyUsage(organizationId) : 0;
    return {
      enabled: settings?.enabled ?? false,
      billingMode: settings?.billingMode ?? 'platform',
      allowedModels: settings?.allowedModels ?? [],
      hasProviderApiKey: Boolean(settings?.encryptedProviderKey),
      monthlyRequestLimit: settings?.monthlyRequestLimit ?? this.getMonthlyRequestLimit(),
      monthlyUsage: usage,
      catalog: await this.getPlatformCatalog(),
    };
  }

  async updateOrganizationSettings(
    userId: string,
    organizationId: string,
    data: UpdateOrganizationAISettingsDto,
  ) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const catalog = await this.getPlatformCatalog();
    const availableIds = new Set(catalog.map(({ id }) => id));
    if (data.allowedModels.some((id) => !availableIds.has(id))) {
      throw new BadRequestException('Choose models from the managed catalog.');
    }
    if (data.enabled && !data.allowedModels.length) {
      throw new BadRequestException('Choose at least one model before enabling AI.');
    }
    if (data.providerApiKey?.trim() && data.clearProviderApiKey) {
      throw new BadRequestException('Set a provider key or remove it, not both.');
    }

    const [existing] = await this.db
      .select()
      .from(schema.organizationAiSettings)
      .where(eq(schema.organizationAiSettings.organizationId, organizationId))
      .limit(1);
    const newProviderKey = data.providerApiKey?.trim();
    if (data.billingMode === 'byok' && newProviderKey) {
      await this.validateOrganizationProviderKey(newProviderKey);
    }
    const encryptedProviderKey = data.clearProviderApiKey
      ? null
      : newProviderKey
        ? this.encryptProviderKey(newProviderKey)
        : (existing?.encryptedProviderKey ?? null);

    if (data.enabled && data.billingMode === 'byok' && !encryptedProviderKey) {
      throw new BadRequestException('Save an OpenRouter key before enabling BYOK.');
    }
    if (data.enabled && data.billingMode === 'platform' && !this.getPlatformKey()) {
      throw new ServiceUnavailableException('Platform AI access is not configured.');
    }

    const values = {
      enabled: data.enabled,
      billingMode: data.billingMode,
      allowedModels: data.allowedModels,
      encryptedProviderKey,
      monthlyRequestLimit: existing?.monthlyRequestLimit ?? this.getMonthlyRequestLimit(),
      updatedBy: userId,
      updatedAt: new Date(),
    };
    const [settings] = existing
      ? await this.db
          .update(schema.organizationAiSettings)
          .set(values)
          .where(eq(schema.organizationAiSettings.id, existing.id))
          .returning()
      : await this.db
          .insert(schema.organizationAiSettings)
          .values({ ...values, organizationId })
          .returning();
    return {
      enabled: settings.enabled,
      billingMode: settings.billingMode,
      allowedModels: settings.allowedModels,
      hasProviderApiKey: Boolean(settings.encryptedProviderKey),
      monthlyRequestLimit: settings.monthlyRequestLimit,
      monthlyUsage: await this.countMonthlyUsage(organizationId),
      catalog,
    };
  }

  async getRoomAccess(userId: string, roomId: string) {
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });
    if (!room) throw new NotFoundException('Study room not found');
    if (!room.branchId) {
      await this.assertRoomParticipant(userId, roomId);
      return {
        enabled: true,
        organizationEnabled: true,
        userEnabled: true,
        canManage: false,
        blockedUserIds: [],
        eligibleUserIds: [],
      };
    }
    const access = await this.getOrganizationAIAccess(room.branchId, userId, roomId);
    const canManage = access.role === 'admin' || access.role === 'teacher';
    if (!canManage || access.role === 'teacher') {
      await this.assertRoomParticipant(userId, roomId);
    }
    const blockedUsers = canManage
      ? await this.db
          .select({ userId: schema.roomAiParticipantAccess.userId })
          .from(schema.roomAiParticipantAccess)
          .where(
            and(
              eq(schema.roomAiParticipantAccess.roomId, roomId),
              eq(schema.roomAiParticipantAccess.enabled, false),
            ),
          )
      : [];
    const eligibleUsers = canManage
      ? await this.db
          .select({ userId: schema.roomParticipants.userId })
          .from(schema.roomParticipants)
          .innerJoin(
            schema.organizationMemberships,
            and(
              eq(schema.organizationMemberships.userId, schema.roomParticipants.userId),
              eq(schema.organizationMemberships.branchId, room.branchId),
              eq(schema.organizationMemberships.role, 'student'),
              eq(schema.organizationMemberships.status, 'active'),
            ),
          )
          .where(eq(schema.roomParticipants.roomId, roomId))
      : [];
    return {
      enabled: access.roomEnabled ?? true,
      organizationEnabled: access.settings?.enabled ?? false,
      userEnabled: access.userEnabled,
      canManage,
      blockedUserIds: blockedUsers.map(({ userId: blockedUserId }) => blockedUserId),
      eligibleUserIds: eligibleUsers.map(({ userId: eligibleUserId }) => eligibleUserId),
    };
  }

  async updateRoomSettings(userId: string, roomId: string, data: UpdateRoomAISettingsDto) {
    const room = await this.assertRoomManager(userId, roomId);
    const [settings] = await this.db
      .insert(schema.roomAiSettings)
      .values({ roomId, enabled: data.enabled, updatedBy: userId, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: schema.roomAiSettings.roomId,
        set: { enabled: data.enabled, updatedBy: userId, updatedAt: new Date() },
      })
      .returning();
    return { roomId: room.id, enabled: settings.enabled };
  }

  async updateRoomUserAccess(actorId: string, roomId: string, data: UpdateRoomAIUserAccessDto) {
    const room = await this.assertRoomManager(actorId, roomId);
    if (!room.branchId) {
      throw new BadRequestException('Individual AI access controls apply to company rooms.');
    }
    const targetRole = await this.getBranchRole(room.branchId, data.userId);
    if (targetRole !== 'student') {
      throw new BadRequestException('Choose an active learner in this branch.');
    }
    const [participant] = await this.db
      .select({ id: schema.roomParticipants.id })
      .from(schema.roomParticipants)
      .where(
        and(
          eq(schema.roomParticipants.roomId, roomId),
          eq(schema.roomParticipants.userId, data.userId),
        ),
      )
      .limit(1);
    if (!participant) throw new NotFoundException('Room participant not found');

    await this.db
      .insert(schema.roomAiParticipantAccess)
      .values({
        roomId,
        userId: data.userId,
        enabled: data.enabled,
        updatedBy: actorId,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [schema.roomAiParticipantAccess.roomId, schema.roomAiParticipantAccess.userId],
        set: { enabled: data.enabled, updatedBy: actorId, updatedAt: new Date() },
      });
    return { userId: data.userId, enabled: data.enabled };
  }

  async chat(userId: string, data: AIChatRequestDto) {
    const messageLength = data.messages.reduce(
      (total, message) => total + message.content.length,
      0,
    );
    if (!data.messages.length || messageLength > 300000) {
      throw new BadRequestException('The conversation is empty or exceeds the context limit.');
    }
    const { organizationId, branchId, apiKey } = data.roomId
      ? await this.assertChatAccess(userId, data.roomId, data.model)
      : await this.getPersonalChatAccess(userId, data.model);

    const baseUrl = this.getBaseUrl();
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: data.model,
          messages: [
            ...(data.context ? [{ role: 'system', content: data.context }] : []),
            ...data.messages,
          ],
          stream: false,
        }),
        signal: AbortSignal.timeout(45000),
      });
    } catch {
      throw new ServiceUnavailableException('The managed AI service is temporarily unavailable.');
    }
    if (!response.ok) {
      throw new BadGatewayException('The managed AI provider rejected this request.');
    }
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new BadGatewayException('The managed AI provider returned an invalid response.');
    }
    const choices =
      typeof payload === 'object' &&
      payload !== null &&
      'choices' in payload &&
      Array.isArray(payload.choices)
        ? payload.choices
        : [];
    const firstChoice = choices[0];
    const message =
      typeof firstChoice === 'object' &&
      firstChoice !== null &&
      'message' in firstChoice &&
      typeof firstChoice.message === 'object' &&
      firstChoice.message !== null &&
      'content' in firstChoice.message
        ? firstChoice.message.content
        : undefined;
    const content = message;
    if (typeof content !== 'string') {
      throw new BadGatewayException('The managed AI provider returned no message.');
    }

    await this.db.insert(schema.aiUsage).values({
      organizationId,
      branchId,
      roomId: data.roomId ?? null,
      userId,
      model: data.model,
    });
    return { content };
  }

  private async assertChatAccess(userId: string, roomId: string, model: string) {
    const room = await this.assertRoomParticipant(userId, roomId);
    if (!room.branchId) {
      return this.getPersonalChatAccess(userId, model);
    }

    const access = await this.getOrganizationAIAccess(room.branchId, userId, roomId);
    if (!access.settings?.enabled || !access.userEnabled) {
      throw new ForbiddenException('AI is disabled for this user or organization.');
    }
    if (access.roomEnabled === false) {
      throw new ForbiddenException('AI is disabled for this room.');
    }
    if (!access.settings.allowedModels.includes(model)) {
      throw new ForbiddenException('This model is not available in this organization.');
    }
    if (access.settings.billingMode === 'platform') {
      const usage = await this.countMonthlyUsage(access.organizationId);
      if (usage >= access.settings.monthlyRequestLimit) {
        throw new ForbiddenException('The organization has reached its monthly AI limit.');
      }
      return {
        organizationId: access.organizationId,
        branchId: room.branchId,
        apiKey: this.requirePlatformKey(),
      };
    }
    if (!access.settings.encryptedProviderKey) {
      throw new ForbiddenException('The organization AI provider key is not configured.');
    }
    return {
      organizationId: access.organizationId,
      branchId: room.branchId,
      apiKey: this.decryptProviderKey(access.settings.encryptedProviderKey),
    };
  }

  private async getOrganizationAIAccess(branchId: string, userId: string, roomId?: string) {
    const [branch] = await this.db
      .select({
        organizationId: schema.organizationBranches.organizationId,
        archivedAt: schema.organizationBranches.archivedAt,
      })
      .from(schema.organizationBranches)
      .where(eq(schema.organizationBranches.id, branchId))
      .limit(1);
    if (!branch || branch.archivedAt) {
      throw new ForbiddenException('This learning branch is not active.');
    }
    const role = await this.getBranchRole(branchId, userId);
    if (!role) throw new ForbiddenException('You are not an active member of this branch.');
    const [settings] = await this.db
      .select()
      .from(schema.organizationAiSettings)
      .where(eq(schema.organizationAiSettings.organizationId, branch.organizationId))
      .limit(1);
    const [roomAccess] = roomId
      ? await this.db
          .select({ enabled: schema.roomAiSettings.enabled })
          .from(schema.roomAiSettings)
          .where(eq(schema.roomAiSettings.roomId, roomId))
          .limit(1)
      : [];
    const [userAccess] = roomId
      ? await this.db
          .select({ enabled: schema.roomAiParticipantAccess.enabled })
          .from(schema.roomAiParticipantAccess)
          .where(
            and(
              eq(schema.roomAiParticipantAccess.roomId, roomId),
              eq(schema.roomAiParticipantAccess.userId, userId),
            ),
          )
          .limit(1)
      : [];
    return {
      organizationId: branch.organizationId,
      role,
      settings,
      roomEnabled: roomAccess?.enabled,
      userEnabled: userAccess?.enabled ?? true,
    };
  }

  private async assertRoomParticipant(userId: string, roomId: string) {
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });
    if (!room) throw new NotFoundException('Study room not found');
    const [participant] = await this.db
      .select({ id: schema.roomParticipants.id })
      .from(schema.roomParticipants)
      .where(
        and(eq(schema.roomParticipants.roomId, roomId), eq(schema.roomParticipants.userId, userId)),
      )
      .limit(1);
    if (!participant) throw new ForbiddenException('Join the room before using its AI assistant.');
    return room;
  }

  private async assertRoomManager(userId: string, roomId: string) {
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });
    if (!room) throw new NotFoundException('Study room not found');
    if (!room.branchId) {
      throw new ForbiddenException('Room AI controls are available only in company rooms.');
    }
    const { role } = await this.getOrganizationAIAccess(room.branchId, userId, roomId);
    if (role !== 'admin' && role !== 'teacher') {
      throw new ForbiddenException('Only a company administrator or teacher can manage room AI.');
    }
    if (role === 'teacher') {
      await this.assertRoomParticipant(userId, roomId);
    }
    return room;
  }

  private async assertOrganizationAdmin(userId: string, organizationId: string) {
    const [administrator] = await this.db
      .select({ id: schema.organizationAdministrators.id })
      .from(schema.organizationAdministrators)
      .where(
        and(
          eq(schema.organizationAdministrators.organizationId, organizationId),
          eq(schema.organizationAdministrators.userId, userId),
        ),
      )
      .limit(1);
    if (!administrator) {
      throw new ForbiddenException('Only organization administrators can manage AI settings.');
    }
  }

  private async getBranchRole(branchId: string, userId: string) {
    const [branch] = await this.db
      .select({ organizationId: schema.organizationBranches.organizationId })
      .from(schema.organizationBranches)
      .where(eq(schema.organizationBranches.id, branchId))
      .limit(1);
    if (!branch) return undefined;
    const [administrator] = await this.db
      .select({ id: schema.organizationAdministrators.id })
      .from(schema.organizationAdministrators)
      .where(
        and(
          eq(schema.organizationAdministrators.organizationId, branch.organizationId),
          eq(schema.organizationAdministrators.userId, userId),
        ),
      )
      .limit(1);
    if (administrator) return 'admin' as const;
    const [membership] = await this.db
      .select({ role: schema.organizationMemberships.role })
      .from(schema.organizationMemberships)
      .where(
        and(
          eq(schema.organizationMemberships.branchId, branchId),
          eq(schema.organizationMemberships.userId, userId),
          eq(schema.organizationMemberships.status, 'active'),
        ),
      )
      .limit(1);
    return membership?.role;
  }

  private async getPlatformCatalog(): Promise<AvailableModel[]> {
    if (this.catalogCache && this.catalogCache.expiresAt > Date.now()) {
      return this.catalogCache.models;
    }
    const allowlist = (this.config.get<string>('AI_ALLOWED_MODELS') ?? '')
      .split(',')
      .map((model) => model.trim())
      .filter(Boolean);
    if (!allowlist.length || !this.getPlatformKey()) return [];

    let response: Response;
    try {
      response = await fetch(`${this.getBaseUrl()}/models`, {
        headers: { Authorization: `Bearer ${this.requirePlatformKey()}` },
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw new ServiceUnavailableException('The managed AI catalog is temporarily unavailable.');
    }
    if (!response.ok) {
      throw new ServiceUnavailableException('The managed AI catalog is temporarily unavailable.');
    }
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new ServiceUnavailableException('The managed AI catalog returned an invalid response.');
    }
    const records =
      typeof payload === 'object' &&
      payload !== null &&
      'data' in payload &&
      Array.isArray(payload.data)
        ? payload.data
        : [];
    const allowed = new Set(allowlist);
    const models = records.flatMap((record): AvailableModel[] => {
      if (
        typeof record !== 'object' ||
        record === null ||
        !('id' in record) ||
        typeof record.id !== 'string' ||
        !allowed.has(record.id)
      ) {
        return [];
      }
      return [
        {
          id: record.id,
          name: 'name' in record && typeof record.name === 'string' ? record.name : record.id,
        },
      ];
    });
    this.catalogCache = { expiresAt: Date.now() + 5 * 60 * 1000, models };
    return models;
  }

  private async countMonthlyUsage(organizationId: string) {
    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);
    const [usage] = await this.db
      .select({ count: count() })
      .from(schema.aiUsage)
      .where(
        and(
          eq(schema.aiUsage.organizationId, organizationId),
          gte(schema.aiUsage.createdAt, monthStart),
        ),
      );
    return usage?.count ?? 0;
  }

  private async assertPersonalQuota(userId: string) {
    const configured = Number(this.config.get<string>('AI_PERSONAL_MONTHLY_REQUEST_LIMIT'));
    const limit = Number.isInteger(configured) && configured > 0 ? configured : 100;
    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);
    const [usage] = await this.db
      .select({ count: count() })
      .from(schema.aiUsage)
      .where(
        and(
          eq(schema.aiUsage.userId, userId),
          isNull(schema.aiUsage.organizationId),
          gte(schema.aiUsage.createdAt, monthStart),
        ),
      );
    if ((usage?.count ?? 0) >= limit) {
      throw new ForbiddenException('You have reached your monthly managed AI limit.');
    }
  }

  private assertModelAvailable(models: AvailableModel[], model: string) {
    if (!models.some(({ id }) => id === model)) {
      throw new ForbiddenException('This model is not available in the managed catalog.');
    }
  }

  private async getPersonalChatAccess(userId: string, model: string) {
    this.assertModelAvailable(await this.getPlatformCatalog(), model);
    await this.assertPersonalQuota(userId);
    return {
      organizationId: null,
      branchId: null,
      apiKey: this.requirePlatformKey(),
    };
  }

  private getMonthlyRequestLimit() {
    const configured = Number(this.config.get<string>('AI_ORGANIZATION_MONTHLY_REQUEST_LIMIT'));
    return Number.isInteger(configured) && configured > 0 ? configured : 1000;
  }

  private async validateOrganizationProviderKey(apiKey: string) {
    let response: Response;
    try {
      response = await fetch(`${this.getBaseUrl()}/models`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw new ServiceUnavailableException('The OpenRouter key could not be verified right now.');
    }
    if (!response.ok) {
      throw new BadRequestException('OpenRouter rejected the organization API key.');
    }
  }

  private getBaseUrl() {
    return (this.config.get<string>('AI_BASE_URL') ?? 'https://openrouter.ai/api/v1').replace(
      /\/+$/,
      '',
    );
  }

  private getPlatformKey() {
    return this.config.get<string>('AI_API_KEY')?.trim() || null;
  }

  private requirePlatformKey() {
    const key = this.getPlatformKey();
    if (!key) throw new ServiceUnavailableException('Platform AI access is not configured.');
    return key;
  }

  private encryptProviderKey(secret: string) {
    const key = this.getEncryptionKey();
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64')).join('.');
  }

  private decryptProviderKey(value: string) {
    const key = this.getEncryptionKey();
    const [iv, authTag, encrypted] = value.split('.').map((part) => Buffer.from(part, 'base64'));
    if (!iv || !authTag || !encrypted || iv.length !== 12 || authTag.length !== 16) {
      throw new ServiceUnavailableException('The organization AI key cannot be decrypted.');
    }
    try {
      const decipher = createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAuthTag(authTag);
      return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
    } catch {
      throw new ServiceUnavailableException('The organization AI key cannot be decrypted.');
    }
  }

  private getEncryptionKey() {
    const encoded = this.config.get<string>('AI_ENCRYPTION_KEY') ?? '';
    const key = Buffer.from(encoded, 'hex');
    if (key.length !== 32) {
      throw new ServiceUnavailableException(
        'AI_ENCRYPTION_KEY must be configured as 64 hex characters.',
      );
    }
    return key;
  }
}
