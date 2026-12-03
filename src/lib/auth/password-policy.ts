export function isValidAdminPassword(password: string): boolean {
  return password.length >= 12;
}
