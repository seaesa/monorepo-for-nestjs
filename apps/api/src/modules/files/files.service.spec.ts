import type { TransactionHost } from '@nestjs-cls/transactional';
import { describe, expect, it, vi } from 'vitest';

import { ErrorCode } from '@repo/contracts';

import type { AuthUser } from '@/common/auth';
import type { PrismaTx } from '@/infra/prisma/transaction';
import type { StorageService } from '@/infra/storage/storage.service';

import { FilesService } from './files.service';

const owner: AuthUser = { id: 'owner', email: 'owner@example.com', role: 'USER' };
const row = {
  id: 'f1',
  ownerId: 'owner',
  name: 'a.txt',
  contentType: 'text/plain',
  size: 5,
  uploadedAt: null,
};

function setup() {
  const storedFile = {
    findFirst: vi.fn().mockResolvedValue(row),
    findMany: vi.fn().mockResolvedValue([]),
    update: vi.fn().mockResolvedValue(row),
    deleteMany: vi.fn(),
  };
  const storage = { sizeOf: vi.fn(), downloadUrl: vi.fn(), remove: vi.fn() };
  const service = new FilesService(
    { tx: { storedFile } } as unknown as TransactionHost<PrismaTx>,
    storage as unknown as StorageService,
  );
  return { service, storedFile, storage };
}

describe('FilesService', () => {
  it.each([
    ['nothing arrived', null],
    ['another size arrived', 4],
  ])('does not confirm a file when %s', async (_name, stored) => {
    const { service, storedFile, storage } = setup();
    storage.sizeOf.mockResolvedValue(stored);

    await expect(service.confirm(owner, row.id)).rejects.toMatchObject({
      code: ErrorCode.FILE_NOT_UPLOADED,
    });
    expect(storedFile.update).not.toHaveBeenCalled();
  });

  it('gives no link to a file whose bytes were never confirmed', async () => {
    const { service, storage } = setup();

    await expect(service.downloadUrl(owner, row.id)).rejects.toMatchObject({
      code: ErrorCode.FILE_NOT_UPLOADED,
    });
    expect(storage.downloadUrl).not.toHaveBeenCalled();
  });

  it('removes unused files a day old, batch by batch', async () => {
    const { service, storedFile, storage } = setup();
    storedFile.findMany
      .mockResolvedValueOnce([{ id: 'f1' }, { id: 'f2' }])
      .mockResolvedValueOnce([{ id: 'f3' }]);

    await expect(service.removeUnused(new Date('2026-01-02T00:00:00Z'))).resolves.toBe(3);

    expect(storedFile.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          createdAt: { lt: new Date('2026-01-01T00:00:00Z') },
          OR: [{ ownerId: null }, { uploadedAt: null }],
        },
      }),
    );
    expect(storage.remove.mock.calls.flat()).toEqual(['files/f1', 'files/f2', 'files/f3']);
  });

  it('keeps the rows when storage fails, so the next run tries again', async () => {
    const { service, storedFile, storage } = setup();
    storedFile.findMany.mockResolvedValue([{ id: 'f1' }]);
    storage.remove.mockRejectedValue(new Error('down'));

    await expect(service.removeUnused()).rejects.toThrow('down');
    expect(storedFile.deleteMany).not.toHaveBeenCalled();
  });
});
