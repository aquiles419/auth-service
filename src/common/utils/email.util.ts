export function maskEmail(email: string): string {
  const [localPart, domain] = email.split('@');

  if (localPart.length <= 3) {
    return `${localPart[0]}${'*'.repeat(localPart.length - 1)}@${domain}`;
  }

  const firstTwo = localPart.substring(0, 2);
  const lastOne = localPart[localPart.length - 1];
  const middleLength = localPart.length - 3;

  return `${firstTwo}${'*'.repeat(middleLength)}${lastOne}@${domain}`;
}
