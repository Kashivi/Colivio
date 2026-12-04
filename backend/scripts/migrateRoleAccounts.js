// One-off: copy accounts from the legacy `sellers` and `technicians` collections
// into `users` with the matching role. Keeps each _id and the existing password
// hash (inserted directly, so it is not re-hashed). Idempotent: accounts already
// in `users` (same _id or email) are skipped, never overwritten. The legacy
// collections are left untouched as a backup.
//
// Usage: node scripts/migrateRoleAccounts.js [--dry-run]
// Uses MONGO_URI (env var wins over backend/.env), like the server.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const SOURCES = [
  { collection: 'sellers', role: 'seller' },
  { collection: 'technicians', role: 'technician' },
];

const main = async () => {
  const dryRun = process.argv.includes('--dry-run');
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/colivio');
  const db = mongoose.connection.db;
  const users = db.collection('users');
  console.log(`Database: ${db.databaseName}${dryRun ? ' (dry run)' : ''}`);

  const counts = { migrated: 0, skipped: 0, invalid: 0 };

  for (const { collection, role } of SOURCES) {
    const docs = await db.collection(collection).find().toArray();
    for (const doc of docs) {
      const email = String(doc.email || '').toLowerCase().trim();
      const label = `${collection} ${doc._id} <${email}>`;

      if (!doc.name || !email || !/^\$2[aby]\$/.test(doc.password || '')) {
        console.log(`INVALID  ${label}: missing name/email or bcrypt password hash`);
        counts.invalid++;
        continue;
      }
      if (role === 'technician' && !doc.skill) {
        console.log(`INVALID  ${label}: technician without skill`);
        counts.invalid++;
        continue;
      }

      const existing = await users.findOne({ $or: [{ _id: doc._id }, { email }] });
      if (existing) {
        const why = existing._id.equals(doc._id) ? 'already migrated' : `email taken by user ${existing._id} (role ${existing.role || 'user'})`;
        console.log(`SKIP     ${label}: ${why}`);
        counts.skipped++;
        continue;
      }

      const now = new Date();
      const user = {
        _id: doc._id,
        name: String(doc.name).trim(),
        email,
        password: doc.password,
        role,
        ...(role === 'technician' ? { skill: String(doc.skill).trim() } : {}),
        createdAt: doc._id.getTimestamp(),
        updatedAt: now,
        __v: 0,
      };
      if (!dryRun) await users.insertOne(user);
      console.log(`${dryRun ? 'WOULD MIGRATE' : 'MIGRATED'} ${label} -> users (role ${role})`);
      counts.migrated++;
    }
  }

  console.log(`Done: ${counts.migrated} ${dryRun ? 'to migrate' : 'migrated'}, ${counts.skipped} skipped, ${counts.invalid} invalid`);
  await mongoose.disconnect();
  if (counts.invalid) process.exitCode = 1;
};

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
