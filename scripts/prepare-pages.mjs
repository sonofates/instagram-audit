import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

await mkdir('pages', { recursive: true });
await cp('landing', 'pages', { recursive: true });
await cp('docs/screenshots/desktop-activity-light.jpg', 'pages/desktop-activity-light.jpg');

const bundle = await readFile('dist/assets/app.js', 'utf8');
const publicBundle = bundle.replace(/\n?\/\/# sourceMappingURL=app\.js\.map\s*$/, '');
await writeFile('pages/app.js', publicBundle);
