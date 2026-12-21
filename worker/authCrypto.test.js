import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  validateUsername,
  validatePassword,
  generateSessionToken,
  sha256Hex,
} from './authCrypto.js';

describe('worker authCrypto', () => {
  it('hashes and verifies passwords with PBKDF2 + unique salts', async () => {
    const first = await hashPassword('driveSafe2026');
    const second = await hashPassword('driveSafe2026');

    expect(first.saltHex).not.toBe(second.saltHex);
    expect(first.hashHex).not.toBe(second.hashHex);
    expect(await verifyPassword('driveSafe2026', first.hashHex, first.saltHex)).toBe(true);
    expect(await verifyPassword('wrongPassword', first.hashHex, first.saltHex)).toBe(false);
  });

  it('validates usernames and passwords cleanly', () => {
    expect(validateUsername('ab').ok).toBe(false);
    expect(validateUsername('bad name!').ok).toBe(false);
    expect(validateUsername('Alex_2026')).toEqual({
      ok: true,
      username: 'Alex_2026',
      usernameLower: 'alex_2026',
    });

    expect(validatePassword('12345').ok).toBe(false);
    expect(validatePassword('123456').ok).toBe(true);
  });

  it('generates unique session tokens and deterministic SHA-256 digests', async () => {
    const t1 = generateSessionToken();
    const t2 = generateSessionToken();
    expect(t1).toHaveLength(64);
    expect(t1).not.toBe(t2);
    expect(await sha256Hex(t1)).toBe(await sha256Hex(t1));
  });
});
