const limit = 8_640_000_000_000_000n;

export function parseTimestamp(input, mode) {
  const value = input.trim();
  if (mode === 'date') {
    const match = /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(value);
    if (!match || match[1] === '-000000') return null;
    const [year, month, day, hour, minute, second = 0] = match.slice(1).map(part => part === undefined ? undefined : Number(part));
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month < 1 || month > 12 || day < 1 || day > days[month - 1] ||
      hour > 23 || minute > 59 || second > 59) return null;
    const milliseconds = Date.parse(value);
    return Number.isNaN(milliseconds) ? null : new Date(milliseconds);
  }

  const pattern = mode === 'seconds' ? /^([+-]?)(\d+)(?:\.(\d{1,3}))?$/ : /^([+-]?)(\d+)$/;
  const match = pattern.exec(value);
  if (!match) return null;

  const [, sign, whole, fraction = ''] = match;
  const magnitude = mode === 'seconds'
    ? BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, '0'))
    : BigInt(whole);
  if (magnitude > limit) return null;
  return new Date(Number(sign === '-' ? -magnitude : magnitude));
}

export function unixSeconds(date) {
  const milliseconds = BigInt(date.getTime());
  const magnitude = milliseconds < 0n ? -milliseconds : milliseconds;
  const fraction = (magnitude % 1000n).toString().padStart(3, '0').replace(/0+$/, '');
  return `${milliseconds < 0n ? '-' : ''}${magnitude / 1000n}${fraction ? '.' + fraction : ''}`;
}
