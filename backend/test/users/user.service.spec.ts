import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';

import { UserResponseDto } from '../../src/users/dtos/user.response.dto.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../src/users/repository/iuser.repository.js';
import {
  PASSWORD_HASHER,
  type IPasswordHasher,
} from '../../src/users/security/ipassword-hasher.js';
import { UserService } from '../../src/users/service/user.service.js';
import { UserProfile, type User } from '../../src/users/user.entity.js';

const createdAt = new Date('2026-01-15T12:00:00.000Z');

const request = {
  name: 'Ana Souza',
  email: 'ana@example.com',
  password: 'secret123',
  profile: UserProfile.STUDENT,
};

const savedUser: User = {
  id: 'user-id',
  name: request.name,
  email: request.email,
  password: 'hashed-password',
  profile: request.profile,
  createdAt,
  loans: [],
};

const userResponse = {
  id: savedUser.id,
  name: savedUser.name,
  email: savedUser.email,
  profile: savedUser.profile,
  createdAt,
};

describe('UserService', () => {
  let service: UserService;
  let createMock: Mock<IUserRepository['create']>;
  let findAllMock: Mock<IUserRepository['findAll']>;
  let findByIdMock: Mock<IUserRepository['findById']>;
  let deleteMock: Mock<IUserRepository['delete']>;
  let hashMock: Mock<IPasswordHasher['hash']>;

  beforeEach(async () => {
    vi.clearAllMocks();

    hashMock = vi.fn<IPasswordHasher['hash']>();
    hashMock.mockResolvedValue('hashed-password');

    createMock = vi.fn<IUserRepository['create']>();
    findAllMock = vi.fn<IUserRepository['findAll']>();
    findByIdMock = vi.fn<IUserRepository['findById']>();
    deleteMock = vi.fn<IUserRepository['delete']>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: USER_REPOSITORY,
          useValue: {
            create: createMock,
            findAll: findAllMock,
            findById: findByIdMock,
            delete: deleteMock,
          },
        },
        {
          provide: PASSWORD_HASHER,
          useValue: { hash: hashMock },
        },
      ],
    }).compile();

    service = module.get(UserService);
  });

  it('hashes the password and persists the user', async () => {
    createMock.mockResolvedValue(savedUser);

    await service.create(request);

    expect(hashMock).toHaveBeenCalledWith('secret123');
    expect(createMock).toHaveBeenCalledWith({
      name: request.name,
      email: request.email,
      password: 'hashed-password',
      profile: request.profile,
    });
  });

  it('returns a response DTO without the password', async () => {
    createMock.mockResolvedValue(savedUser);

    const result = await service.create(request);

    expect(result).toBeInstanceOf(UserResponseDto);
    expect(result).toEqual(userResponse);
    expect(result).not.toHaveProperty('password');
  });

  it('does not persist when hashing fails', async () => {
    hashMock.mockRejectedValueOnce(new Error('hash failed'));

    await expect(service.create(request)).rejects.toThrow('hash failed');

    expect(createMock).not.toHaveBeenCalled();
  });

  it('propagates repository errors on save', async () => {
    createMock.mockRejectedValueOnce(new Error('database unavailable'));

    await expect(service.create(request)).rejects.toThrow(
      'database unavailable',
    );
  });

  it('returns all users mapped to response DTOs', async () => {
    findAllMock.mockResolvedValue([savedUser]);

    const result = await service.findAll();

    expect(findAllMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual([userResponse]);
  });

  it('returns a user by id', async () => {
    findByIdMock.mockResolvedValue(savedUser);

    const result = await service.findById(savedUser.id);

    expect(findByIdMock).toHaveBeenCalledWith(savedUser.id);
    expect(result).toBeInstanceOf(UserResponseDto);
    expect(result).toEqual(userResponse);
  });

  it('throws NotFoundException when the user does not exist', async () => {
    findByIdMock.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('deletes an existing user', async () => {
    deleteMock.mockResolvedValue(true);

    await expect(service.delete(savedUser.id)).resolves.toBeUndefined();
    expect(deleteMock).toHaveBeenCalledWith(savedUser.id);
  });

  it('throws NotFoundException when deleting a missing user', async () => {
    deleteMock.mockResolvedValue(false);

    await expect(service.delete('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
