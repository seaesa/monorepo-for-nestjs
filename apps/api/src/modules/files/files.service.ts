import { accessibleBy } from '@casl/prisma/runtime';
import { TransactionHost } from '@nestjs-cls/transactional';
import { Injectable } from '@nestjs/common';

import {
  contract,
  type CreateFileInput,
  ErrorCode,
  fileTypeSchema,
  type RouteResult,
} from '@repo/contracts';

import type { AuthUser } from '@/common/auth';
import { defineAbilityFor } from '@/common/authorization';
import { AppException } from '@/common/exceptions';
import { MS_PER_SECOND, SECONDS_PER_DAY } from '@/common/time';
import type { StoredFile as FileRow } from '@/generated/prisma/client';
import type { PrismaTx } from '@/infra/prisma/transaction';
import { StorageService } from '@/infra/storage/storage.service';

/** Long past the life of an upload link, so no upload can arrive after its row is gone. */
const UNUSED_AFTER_MS = SECONDS_PER_DAY * MS_PER_SECOND;
const REMOVE_BATCH = 100;

/** The client uploads and downloads by signed link; the API only keeps the record. */
@Injectable()
export class FilesService {
  constructor(
    private readonly db: TransactionHost<PrismaTx>,
    private readonly storage: StorageService,
  ) {}

  async create(
    actor: AuthUser,
    input: CreateFileInput,
  ): Promise<RouteResult<typeof contract.files.create>> {
    const { id } = await this.db.tx.storedFile.create({ data: { ownerId: actor.id, ...input } });
    const upload = await this.storage.uploadUrl(storageKey(id), input.contentType, input.size);
    return { id, uploadUrl: upload.url, headers: upload.headers };
  }

  async confirm(actor: AuthUser, id: string): Promise<RouteResult<typeof contract.files.confirm>> {
    let file = await this.find(actor, id, 'update');
    if (!file.uploadedAt) {
      if ((await this.storage.sizeOf(storageKey(id))) !== file.size)
        throw new AppException(ErrorCode.FILE_NOT_UPLOADED);
      file = await this.db.tx.storedFile.update({
        where: { id },
        data: { uploadedAt: new Date() },
      });
    }
    return { ...file, contentType: fileTypeSchema.parse(file.contentType) };
  }

  async downloadUrl(actor: AuthUser, id: string): Promise<string> {
    const file = await this.find(actor, id, 'read');
    if (!file.uploadedAt) throw new AppException(ErrorCode.FILE_NOT_UPLOADED);
    return this.storage.downloadUrl(storageKey(id), file.name);
  }

  /** Out of reach at once; `removeUnused` removes the bytes later. */
  async remove(actor: AuthUser, id: string): Promise<void> {
    await this.find(actor, id, 'delete');
    await this.db.tx.storedFile.update({ where: { id }, data: { ownerId: null } });
  }

  /** Objects first, then rows: a failure half-way leaves rows for the next run to retry. */
  async removeUnused(now = new Date()): Promise<number> {
    const files = await this.db.tx.storedFile.findMany({
      where: {
        createdAt: { lt: new Date(now.getTime() - UNUSED_AFTER_MS) },
        OR: [{ ownerId: null }, { uploadedAt: null }],
      },
      select: { id: true },
      take: REMOVE_BATCH,
    });
    if (files.length === 0) return 0;
    const ids = files.map(({ id }) => id);
    await Promise.all(ids.map((id) => this.storage.remove(storageKey(id))));
    await this.db.tx.storedFile.deleteMany({ where: { id: { in: ids } } });
    return ids.length + (await this.removeUnused(now));
  }

  private async find(
    actor: AuthUser,
    id: string,
    action: 'read' | 'update' | 'delete',
  ): Promise<FileRow> {
    const allowed = accessibleBy(defineAbilityFor(actor), action).ofType('StoredFile');
    // No owner = deleted, for an admin too.
    const file = await this.db.tx.storedFile.findFirst({
      where: { AND: [allowed, { id, ownerId: { not: null } }] },
    });
    if (!file) throw new AppException(ErrorCode.FILE_NOT_FOUND);
    return file;
  }
}

const storageKey = (id: string) => `files/${id}`;
