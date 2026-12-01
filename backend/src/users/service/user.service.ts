import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { LoginRequestDto } from '../dtos/login.request.dto.js';
import { UserRequestDto } from '../dtos/user.request.dto.js';
import { UserResponseDto } from '../dtos/user.response.dto.js';
import { UserMapper } from '../mappers/user.mapper.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../repository/iuser.repository.js';
import {
  PASSWORD_HASHER,
  type IPasswordHasher,
} from '../security/ipassword-hasher.js';

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async create(data: UserRequestDto): Promise<UserResponseDto> {
    const hashedPassword = await this.passwordHasher.hash(data.password);

    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      profile: data.profile,
    });

    return UserMapper.toResponse(user);
  }

  async signIn(data: LoginRequestDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findByEmail(data.email.trim());

    if (
      !user ||
      !(await this.passwordHasher.compare(data.password, user.password))
    ) {
      throw new UnauthorizedException('E-mail ou senha incorretos.');
    }

    return UserMapper.toResponse(user);
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => UserMapper.toResponse(user));
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    return UserMapper.toResponse(user);
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.userRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }
}
