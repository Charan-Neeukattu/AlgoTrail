import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db';
import { AdminAuditLogModel, UserModel } from '../models';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function getEmailArg(): string | null {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === '--email' && args[i + 1]) {
      return args[i + 1]!.trim().toLowerCase();
    }
    if (arg.startsWith('--email=')) {
      return arg.slice('--email='.length).trim().toLowerCase();
    }
  }
  return null;
}

async function main() {
  const email = getEmailArg();
  if (!email || !email.includes('@')) {
    console.error('Usage: npm run admin:promote -- --email user@example.com');
    process.exit(1);
  }

  const connected = await connectDatabase(process.env.MONGODB_URI);
  if (!connected) {
    console.error('Failed to connect to MongoDB. Check MONGODB_URI in .env.');
    process.exit(1);
  }

  try {
    const user = await UserModel.findOne({ email });
    if (!user) {
      console.error(`No existing user found with email: ${email}`);
      console.error('Register the account first through the UI, then run this command.');
      process.exit(1);
    }

    if (user.role === 'admin') {
      console.log(`User ${user.email} (${user.name}) is already an administrator.`);
      return;
    }

    user.role = 'admin';
    if (user.status === 'suspended') {
      user.status = 'active';
    }
    await user.save();

    await AdminAuditLogModel.create({
      actorId: 'system-cli',
      actorEmail: 'system-cli',
      action: 'promote_admin',
      targetType: 'user',
      targetId: String(user._id),
      details: `Promoted ${user.email} to administrator via server-side CLI script.`,
    });

    console.log(`Successfully promoted ${user.email} (${user.name}) to administrator.`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error('Admin promotion failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
