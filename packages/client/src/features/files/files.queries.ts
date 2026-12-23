import { useMutation } from '@tanstack/react-query';

import { contract, type CreateFileInput, type StoredFile } from '@repo/contracts';

import { request } from '#/http/client';

/** Long enough for the largest file on a slow connection. */
const UPLOAD_TIMEOUT_MS = 300_000;

export interface FileToUpload extends Omit<CreateFileInput, 'size'> {
  /** The bytes, or a local file uri (React Native camera, picker) that is read first. */
  source: Blob | string;
}

/** Ask for a link, PUT the bytes straight to storage, confirm. Keep the `id` of the result. */
export async function uploadFile({ source, ...target }: FileToUpload): Promise<StoredFile> {
  const body = typeof source === 'string' ? await (await fetch(source)).blob() : source;
  const upload = await request(contract.files.create, { body: { ...target, size: body.size } });
  // The link is not our API: a plain fetch with exactly the signed headers and no token.
  const put = await fetch(upload.uploadUrl, {
    method: 'PUT',
    headers: upload.headers,
    body,
    signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
  });
  if (!put.ok) throw new Error(`upload failed: ${put.status}`);
  return request(contract.files.confirm, { params: { id: upload.id } });
}

export function useUploadFile() {
  return useMutation({ mutationFn: uploadFile });
}
