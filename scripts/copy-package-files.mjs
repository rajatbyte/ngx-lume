// Copies the shared LICENSE and CHANGELOG into each built package in dist/.
import { copyFileSync, existsSync } from 'node:fs';

const files = ['LICENSE', 'CHANGELOG.md'];
for (const lib of ['coachmark', 'spotlight']) {
  const dest = `dist/${lib}`;
  if (!existsSync(dest)) continue;
  for (const file of files) copyFileSync(file, `${dest}/${file}`);
  console.log(`Copied ${files.join(', ')} → ${dest}`);
}
