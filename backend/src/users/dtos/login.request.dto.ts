import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginRequestDto {
  /** E-mail da carteirinha cadastrada. */
  @IsEmail()
  email: string;

  /** Senha em texto puro; comparada com o hash salvo no banco. */
  @IsString()
  @IsNotEmpty()
  password: string;
}
