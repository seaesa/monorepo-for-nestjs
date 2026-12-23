import { z } from 'zod';

import { okResponseSchema, zDateTime, zId } from '../common';
import { limits } from '../limits';
import { defineRoute } from '../route';

/** What a client may upload. HTML, SVG and scripts could run in a browser, so they stay out. */
export const fileTypes = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'text/plain',
  'text/csv',
] as const;
export const fileTypeSchema = z.enum(fileTypes);
export type FileType = z.output<typeof fileTypeSchema>;

export const createFileSchema = z.object({
  name: z.string().min(1).max(limits.file.name),
  contentType: fileTypeSchema,
  /** Bytes; storage refuses an upload of any other size. */
  size: z.number().int().min(1).max(limits.file.bytes),
});
export type CreateFileInput = z.input<typeof createFileSchema>;

export const storedFileSchema = createFileSchema
  .extend({ id: zId, createdAt: zDateTime })
  .meta({ id: 'StoredFile' });
export type StoredFile = z.output<typeof storedFileSchema>;

/** PUT the bytes to `uploadUrl` with exactly these `headers`, then confirm the file. */
export const fileUploadSchema = z
  .object({ id: zId, uploadUrl: z.string(), headers: z.record(z.string(), z.string()) })
  .meta({ id: 'FileUpload' });
export type FileUpload = z.output<typeof fileUploadSchema>;

export const filesRoutes = {
  create: defineRoute({
    method: 'POST',
    path: '/files',
    body: createFileSchema,
    response: fileUploadSchema,
  }),
  confirm: defineRoute({
    method: 'POST',
    path: '/files/:id/confirm',
    response: storedFileSchema,
  }),
  download: defineRoute({
    method: 'GET',
    path: '/files/:id/download',
    response: z.object({ url: z.string() }),
  }),
  remove: defineRoute({ method: 'DELETE', path: '/files/:id', response: okResponseSchema }),
};
