export function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .map(name => name.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');
}

export function formatRole(role: string): string {
  switch (role) {
    case 'student':
      return 'Student';
    case 'faculty':
      return 'Faculty';
    case 'admin':
      return 'Administrator';
    default:
      return role;
  }
}
