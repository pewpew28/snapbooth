// Run: node scripts/run.mjs
import { execSync } from 'child_process';
try {
  execSync('node scripts/generate-icons.mjs', { stdio: 'inherit' });
} catch(e) {
  process.exit(1);
}
