import { execSync } from 'child_process';
import { existsSync } from 'fs';
import { resolve } from 'path';
import { config } from 'dotenv';

// Load environment variables
config();

console.log('🔍 Checking system setup...\n');

const checks = [
  { name: 'Docker', command: 'docker --version' },
  { name: 'Docker Compose', command: 'docker compose version' },
  { name: 'Node.js', command: 'node --version' },
  { name: 'npm', command: 'npm --version' }
];

let allPassed = true;

checks.forEach(check => {
  try {
    execSync(check.command, { stdio: 'ignore' });
    console.log(`✅ ${check.name} is installed`);
  } catch (error) {
    console.error(`❌ ${check.name} is not installed or not in PATH`);
    allPassed = false;
  }
});

// Check for .env file
const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath)) {
  console.log('✅ .env file found');
} else {
  console.error('❌ .env file is missing. Please create it based on the README.');
  allPassed = false;
}

if (!allPassed) {
  process.exit(1);
}

console.log('\n System check complete. Everything looks good!');