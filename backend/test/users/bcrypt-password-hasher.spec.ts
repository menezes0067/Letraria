import { BcryptPasswordHasher } from '../../src/users/security/bcrypt-password-hasher.js';

const { hashMock } = vi.hoisted(() => ({
  hashMock: vi.fn<(password: string, rounds: number) => Promise<string>>(),
}));

vi.mock('bcrypt', () => ({ hash: hashMock }));

describe('BcryptPasswordHasher', () => {
  it('hashes the password with ten salt rounds', async () => {
    hashMock.mockResolvedValue('hashed-password');
    const hasher = new BcryptPasswordHasher();

    await expect(hasher.hash('secret123')).resolves.toBe('hashed-password');
    expect(hashMock).toHaveBeenCalledWith('secret123', 10);
  });
});
