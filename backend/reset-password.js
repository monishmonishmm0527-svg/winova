const readline = require('readline');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

function ask(question) {
  const prompt = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    prompt.question(question, (answer) => {
      prompt.close();
      resolve(answer.trim());
    });
  });
}

function askSecret(question) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(new Error('Run this command in an interactive terminal.'));
      return;
    }

    let value = '';
    const finish = (error) => {
      input.removeListener('data', onData);
      input.setRawMode(false);
      process.stdout.write('\n');
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (key) => {
      if (key === '\u0003') {
        finish(new Error('Password reset cancelled.'));
      } else if (key === '\r' || key === '\n') {
        finish();
      } else if (key === '\u007f' || key === '\b') {
        value = value.slice(0, -1);
      } else {
        value += key;
      }
    };

    process.stdout.write(question);
    input.setRawMode(true);
    input.setEncoding('utf8');
    input.resume();
    input.on('data', onData);
  });
}

async function resetPassword() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required in backend/.env.');
  }

  const email = (await ask('Staff account email: ')).toLowerCase();
  if (!email) {
    throw new Error('Email is required.');
  }

  const password = await askSecret('New password (input hidden): ');
  const confirmation = await askSecret('Confirm new password (input hidden): ');
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }
  if (password !== confirmation) {
    throw new Error('Passwords do not match.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error(`No staff account found for ${email} in database "${mongoose.connection.name}".`);
  }

  user.passwordHash = await bcrypt.hash(password, 10);
  await user.save();
  console.log(`Password reset for ${email} in database "${mongoose.connection.name}".`);
}

resetPassword()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
