import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const publicPaths = ['index.html', 'studio.css', 'src', 'assets', 'vendor'];

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const path of publicPaths) {
  cpSync(join(root, path), join(output, path), { recursive: true });
}
writeFileSync(join(output, '.nojekyll'), '');
console.log('배포용 폴더 dist/를 만들었습니다.');
