// Create an admin, or promote an existing user to admin.
// Usage: node scripts/createAdmin.js <email> <password> [name]
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const main = async () => {
  const [email, password, name = 'Admin'] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Usage: node scripts/createAdmin.js <email> <password> [name]');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/colivio');

  let user = await User.findOne({ email: email.toLowerCase().trim() });
  if (user) {
    user.role = 'admin';
    user.password = password;
  } else {
    user = new User({ name, email, password, role: 'admin' });
  }
  await user.save();
  console.log(`Admin ready: ${user.email}`);

  await mongoose.disconnect();
};

main().catch((err) => {
  console.error('Failed to create admin:', err.message);
  process.exit(1);
});
