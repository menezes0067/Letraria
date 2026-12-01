import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { UserRequestDto } from '../dtos/user.request.dto.js';
import { UserResponseDto } from '../dtos/user.response.dto.js';
import { UserService } from '../service/user.service.js';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Cadastra um usuário. A senha é recebida em texto puro e guardada apenas
   * como hash. O e-mail precisa ser único.
   */
  @Post()
  create(@Body() dto: UserRequestDto): Promise<UserResponseDto> {
    return this.userService.create(dto);
  }

  /** Lista todos os usuários. */
  @Get()
  findAll(): Promise<UserResponseDto[]> {
    return this.userService.findAll();
  }

  /** Busca um usuário pelo id. */
  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<UserResponseDto> {
    return this.userService.findById(id);
  }

  /** Exclui um usuário. */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.userService.delete(id);
  }
}
