import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';

import { UserProfile } from '../user.entity.js';

export class UserRequestDto {
  /** Nome completo. */
  @IsString()
  @IsNotEmpty()
  name: string;

  /** E-mail único do usuário. */
  @IsEmail()
  email: string;

  /** Senha em texto puro; o servidor guarda apenas o hash. */
  @IsString()
  @MinLength(6)
  password: string;

  /** Perfil de acesso. */
  @IsEnum(UserProfile)
  profile: UserProfile;
}
