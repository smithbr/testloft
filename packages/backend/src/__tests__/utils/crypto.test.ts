import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { encrypt, decrypt } from '../../utils/crypto'

describe('encrypt / decrypt', () => {
  it('round-trip returns original string', () => {
    const plain = 'my-secret-token'
    expect(decrypt(encrypt(plain))).toBe(plain)
  })

  it('produces different ciphertext each call (IV randomness)', () => {
    const plain = 'same-input'
    expect(encrypt(plain)).not.toBe(encrypt(plain))
  })

  it('throws when ciphertext is tampered', () => {
    const cipher = encrypt('hello')
    const tampered = cipher.slice(0, -4) + 'AAAA'
    expect(() => decrypt(tampered)).toThrow()
  })

  it('handles empty string input', () => {
    expect(decrypt(encrypt(''))).toBe('')
  })

  describe('when ENCRYPTION_SECRET is unset', () => {
    let saved: string | undefined

    beforeEach(() => {
      saved = process.env.ENCRYPTION_SECRET
      delete process.env.ENCRYPTION_SECRET
    })

    afterEach(() => {
      process.env.ENCRYPTION_SECRET = saved
    })

    it('throws when ENCRYPTION_SECRET is missing', () => {
      expect(() => encrypt('x')).toThrow('ENCRYPTION_SECRET')
    })
  })
})
