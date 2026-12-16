export const groups = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()+',
  extra: '~`[];?,',
};

export type Group = keyof typeof groups;

export function getPools(selected: Group[], similar: boolean) {
  return selected.map(key => similar ? groups[key].replace(/[iI1loO0]/g, '') : groups[key]);
}

// Reject the incomplete range at the end of each byte to avoid modulo bias.
function randomIndex(size: number) {
  const byte = new Uint8Array(1);
  do {
    crypto.getRandomValues(byte);
  } while (byte[0] >= 256 - 256 % size);
  return byte[0] % size;
}

export function generatePassword(length: number, selected: Group[], similar: boolean, unique: boolean) {
  const pools = getPools(selected, similar);
  const alphabet = pools.join('');
  if (!alphabet || !Number.isInteger(length) || length < 8 || length > 128 || (unique && length > alphabet.length)) {
    return '';
  }

  // Retry the entire sample so all passwords meeting the policy are equally likely.
  for (;;) {
    const chars = [...alphabet];
    const result: string[] = [];
    while (result.length < length) {
      const index = randomIndex(chars.length);
      result.push(chars[index]);
      if (unique) {
        chars.splice(index, 1);
      }
    }
    if (pools.every(pool => result.some(char => pool.includes(char)))) {
      return result.join('');
    }
  }
}
