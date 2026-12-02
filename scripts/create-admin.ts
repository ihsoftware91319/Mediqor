/* Usage: npm run create-admin -- you@company.com "Strong Password" "Your Name"
 * Creates an admin, or resets the password if the email already exists. */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const [email, password, name = 'Administrator'] = process.argv.slice(2);

async function main() {
  if (!email || !password || password.length < 8) {
    console.error('Usage: npm run create-admin -- <email> <password (8+ chars)> [name]');
    process.exit(1);
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash, role: 'ADMIN', totpEnabled: false, totpSecret: null, tokenVersion: { increment: 1 } },
    create: { email: email.toLowerCase(), name, passwordHash, role: 'ADMIN' },
  });
  console.log(`Admin ready: ${user.email} (password set, two-factor sign-in reset, other sessions signed out)`);
}

main().finally(() => prisma.$disconnect());
