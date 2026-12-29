import { cpSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Stage the static Pages tree from scratch. Verification has no Git history.
const output = 'build/site';
const started = Date.now();
let status = 'failed';
try {
  rmSync(output, { recursive: true, force: true });
  for (const entry of [
    '.nojekyll', 'CNAME', 'index.html', 'blog', 'assets', 'hero', 'features',
    'footer-options', 'platform', 'waitlist', 'vendor', 'legal', 'download',
    'archive1', 'archive2', 'v2', 'auth-design'
  ]) {
    cpSync(entry, join(output, entry), { recursive: true });
  }
  for (const file of [
    'index.html', 'blog/index.html', 'blog/brief.html', 'blog/report.html', 'blog/review.html',
    'legal/privacy.html', 'legal/terms.html', 'download/android/index.html',
    'archive1/index.html', 'archive2/index.html', 'v2/index.html'
  ]) {
    const info = statSync(join(output, file));
    if (!info.isFile() || !info.size) throw new Error(`Invalid page: ${file}`);
  }
  status = 'passed';
} finally {
  console.log(`TRACELAYER_VERIFICATION_STAGE:${status}:${Date.now() - started}:Static site build`);
}
