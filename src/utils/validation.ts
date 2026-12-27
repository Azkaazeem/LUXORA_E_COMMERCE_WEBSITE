const DISPOSABLE_OR_FAKE_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'testing.com',
  'fake.com',
  'invalid.com',
  'abc.com',
  'xyz.com',
  'asdf.com',
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  'guerrillamail.com',
  '10minutemail.com',
  'yopmail.com',
  'trashmail.com',
  'fakeinbox.com',
  'sharklasers.com',
  'dispostable.com',
  'throwawaymail.com',
  'getnada.com',
  'maildrop.cc',
  'mintemail.com',
  'mohmal.com',
  'emailondeck.com',
]);

const DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllook.com': 'outlook.com',
};

const FAKE_LOCAL_PARTS = new Set([
  'test',
  'testing',
  'fake',
  'dummy',
  'demo',
  'sample',
  'example',
  'asdf',
  'asdfg',
  'asdfgh',
  'qwerty',
  'qwertyuiop',
  'abc',
  'abcd',
  'abcde',
  'abcdef',
  '1234',
  '12345',
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '000000',
  '111111',
  'none',
  'null',
  'noreply',
  'no-reply',
  'random',
  'email',
  'mail',
  'user',
  'temp',
  'spam',
]);

function isRepeatedOrSequential(str: string): boolean {
  const cleaned = str.replace(/[^a-z0-9]/gi, '').toLowerCase();
  if (cleaned.length < 4) return false;
  if (/^(.)\1+$/.test(cleaned)) return true;

  const ascDigits = '01234567890123456789';
  const descDigits = '98765432109876543210';
  const ascAlpha = 'abcdefghijklmnopqrstuvwxyz';
  const descAlpha = 'zyxwvutsrqponmlkjihgfedcba';

  if (
    /^\d+$/.test(cleaned) &&
    (ascDigits.includes(cleaned) || descDigits.includes(cleaned))
  ) {
    return true;
  }
  if (
    /^[a-z]+$/.test(cleaned) &&
    cleaned.length >= 5 &&
    (ascAlpha.includes(cleaned) || descAlpha.includes(cleaned))
  ) {
    return true;
  }
  return false;
}

export function validateEmailFormat(rawEmail: string): string | null {
  const email = (rawEmail || '').trim().toLowerCase();
  if (!email) {
    return 'Please enter your email address.';
  }
  if (email.length > 254 || /\s/.test(email)) {
    return 'Please enter a valid, real email address.';
  }

  const parts = email.split('@');
  if (parts.length !== 2) {
    return 'Please enter a valid email address with a single "@" symbol.';
  }
  const [local, domain] = parts;
  if (!local || !domain || !domain.includes('.')) {
    return 'Please enter a valid email address (for example, name@gmail.com).';
  }
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return 'Email username format is invalid. Avoid leading, trailing, or double dots.';
  }
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) {
    return 'Email contains unsupported characters.';
  }

  const domainLabels = domain.split('.');
  const tld = domainLabels[domainLabels.length - 1];
  if (
    domainLabels.some((lbl) => !lbl || lbl.startsWith('-') || lbl.endsWith('-') || !/^[a-z0-9-]+$/.test(lbl)) ||
    tld.length < 2 ||
    !/^[a-z]+$/.test(tld)
  ) {
    return 'Please enter a real email domain (for example, @gmail.com or @outlook.com).';
  }

  if (DOMAIN_TYPOS[domain]) {
    return `Did you mean @${DOMAIN_TYPOS[domain]}? Please enter a real email address.`;
  }
  if (DISPOSABLE_OR_FAKE_DOMAINS.has(domain)) {
    return 'Temporary or fake email domains are not allowed. Please use a real email address.';
  }

  const baseLocal = local.split('+')[0];
  if (FAKE_LOCAL_PARTS.has(baseLocal) || isRepeatedOrSequential(baseLocal.replace(/\./g, ''))) {
    return 'Please enter your real email address instead of a random or placeholder email.';
  }

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const gmailLocal = baseLocal;
    if (gmailLocal.length < 6 || gmailLocal.length > 30) {
      return 'A real Gmail address must have 6 to 30 characters before @gmail.com.';
    }
    if (!/^[a-z0-9.]+$/.test(gmailLocal)) {
      return 'A real Gmail address can only contain letters, numbers, and dots.';
    }
  }

  return null;
}

const VALID_PK_PREFIX_RE = /^3(0[0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|55)/;

export function validatePhoneNumber(rawPhone: string): string | null {
  const trimmed = (rawPhone || '').trim();
  if (!trimmed) {
    return 'Please enter your phone number.';
  }
  if (/[^0-9+\s()-]/.test(trimmed)) {
    return 'Phone number can only contain digits, spaces, hyphens, or a leading "+".';
  }

  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) {
    return 'Please enter a real phone number.';
  }

  // Pakistan local (03XXXXXXXXX) or country-code (+923XXXXXXXXX / 923XXXXXXXXX)
  const isPkLocal = digits.startsWith('03');
  const isPkIntl = digits.startsWith('923');
  if (isPkLocal || isPkIntl) {
    const subscriber = isPkLocal ? digits.slice(1) : digits.slice(2); // 10 digits starting with 3
    if (subscriber.length !== 10) {
      return 'Please enter a valid 11-digit Pakistani mobile number (for example, 0300-4829173).';
    }
    if (!VALID_PK_PREFIX_RE.test(subscriber)) {
      return 'That Pakistani mobile network prefix does not exist. Use a real number (030x–034x or 0355).';
    }
    const tail = subscriber.slice(3); // 7 subscriber digits
    if (isRepeatedOrSequential(subscriber) || isRepeatedOrSequential(tail) || /^(\d\d)\1\1/.test(tail)) {
      return 'Please enter a real active phone number, not a repeated or sequential dummy number.';
    }
    return null;
  }

  // International E.164 format (+countrycode...)
  if (hasPlus) {
    if (digits.length < 10 || digits.length > 15 || digits.startsWith('0')) {
      return 'Please enter a valid international phone number with country code (10 to 15 digits).';
    }
    if (isRepeatedOrSequential(digits) || isRepeatedOrSequential(digits.slice(-7))) {
      return 'Please enter a real active phone number, not a repeated or sequential dummy number.';
    }
    return null;
  }

  return 'Please enter a real Pakistani mobile number (03XX-XXXXXXX) or an international number starting with "+".';
}
