import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthController } from './controllers/auth.controller.js';
import { UserController } from './controllers/user.controller.js';
import { User } from './user.entity.js';
import { UserRepository } from './repository/user.repository.js';
import { USER_REPOSITORY } from './repository/iuser.repository.js';
import { BcryptPasswordHasher } from './security/bcrypt-password-hasher.js';
import { PASSWORD_HASHER } from './security/ipassword-hasher.js';
import { UserService } from './service/user.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UserController, AuthController],
  providers: [
    UserService,
    UserRepository,
    {
      provide: USER_REPOSITORY,
      useExisting: UserRepository,
    },
    BcryptPasswordHasher,
    {
      provide: PASSWORD_HASHER,
      useExisting: BcryptPasswordHasher,
    },
  ],
  exports: [UserService],
})
export class UserModule {}
