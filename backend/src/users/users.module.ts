import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ai, RecoveryPasswordCode, RegCode, SessionCookie, User } from './users.entity.js';
import { SendemailService } from './users.sendletter.service.js';
import { SessionServce } from './users.session.service.js';
import { AiServise } from './users.ai.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, RecoveryPasswordCode, SessionCookie, Ai, RegCode])],
  providers: [UsersService, SendemailService, SessionServce, AiServise],
  controllers: [UsersController]
})
export class UsersModule {}
