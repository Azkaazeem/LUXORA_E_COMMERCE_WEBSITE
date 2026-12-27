import dns from 'dns/promises';
import { validateEmailFormat, validatePhoneNumber } from '../src/utils/validation.ts';

export { validatePhoneNumber };

const DEFINITIVE_MISSING_CODES = new Set(['ENOTFOUND', 'ENODATA', 'ENOENT', 'ESERVFAIL']);

export async function validateEmailWithMx(rawEmail: string): Promise<string | null> {
  const formatError = validateEmailFormat(rawEmail);
  if (formatError) {
    return formatError;
  }

  const domain = rawEmail.trim().toLowerCase().split('@')[1];
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('DNS_TIMEOUT')), 3500)
      ),
    ]);
    if (!Array.isArray(records) || records.length === 0) {
      return `The email domain "@${domain}" does not appear to accept real emails. Please use a valid email address.`;
    }
    return null;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code && DEFINITIVE_MISSING_CODES.has(code)) {
      return `The email domain "@${domain}" does not exist. Please enter a real email address.`;
    }
    // Transient network/timeout errors should not block real users.
    return null;
  }
}
