import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { LoginRequestDto } from '../dtos/login.request.dto.js';
import { UserResponseDto } from '../dtos/user.response.dto.js';
import { UserService } from '../service/user.service.js';

/**
 * Login mínimo para o projeto acadêmico: compara a senha com o hash salvo e
 * devolve o usuário. Não há token, sessão no servidor nem guardas — o frontend
 * guarda o usuário retornado apenas para saber quem está navegando.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly userService: UserService) {}

  /**
   * Entra com um usuário cadastrado. Valida e-mail e senha contra o hash salvo
   * no cadastro e retorna o usuário sem a senha.
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginRequestDto): Promise<UserResponseDto> {
    return this.userService.signIn(dto);
  }
}
