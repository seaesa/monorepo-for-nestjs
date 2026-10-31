import { Module } from '@nestjs/common';

import { DevicesModule } from '../devices/devices.module';
import { MailModule } from '../mail/mail.module';
import { UsersModule } from '../users/users.module';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';

@Module({
  imports: [UsersModule, MailModule, DevicesModule],
  controllers: [AuthController],
  providers: [AuthService, TokenService],
})
export class AuthModule {}
