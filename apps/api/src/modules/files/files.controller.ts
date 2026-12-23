import { Controller, HttpCode, HttpStatus, Param } from '@nestjs/common';

import { contract, type RouteBody, type RouteResult } from '@repo/contracts';

import { type AuthUser, CurrentUser } from '@/common/auth';
import { Endpoint, ReqBody } from '@/common/contract';
import { ParseIdPipe } from '@/common/pipes/parse-id.pipe';

import { FilesService } from './files.service';

const r = contract.files;

@Controller()
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Endpoint(r.create)
  create(
    @CurrentUser() user: AuthUser,
    @ReqBody() body: RouteBody<typeof r.create>,
  ): Promise<RouteResult<typeof r.create>> {
    return this.files.create(user, body);
  }

  @Endpoint(r.confirm)
  @HttpCode(HttpStatus.OK)
  confirm(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIdPipe) id: string,
  ): Promise<RouteResult<typeof r.confirm>> {
    return this.files.confirm(user, id);
  }

  @Endpoint(r.download)
  async download(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIdPipe) id: string,
  ): Promise<RouteResult<typeof r.download>> {
    return { url: await this.files.downloadUrl(user, id) };
  }

  @Endpoint(r.remove)
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIdPipe) id: string,
  ): Promise<RouteResult<typeof r.remove>> {
    await this.files.remove(user, id);
    return { ok: true };
  }
}
