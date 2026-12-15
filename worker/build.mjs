// Packs the built site (site/dist) into the Worker as src/files.js: node worker/build.mjs
// Run node site/src/build.mjs first (npm run build does both).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '../site/dist');
const files = {};
for (const f of fs.readdirSync(dist)) files[f] = fs.readFileSync(path.join(dist, f), 'utf8');
fs.writeFileSync(path.join(here, 'src/files.js'), '// Built from site/dist by build.mjs. Do not edit.\nexport default ' + JSON.stringify(files) + ';\n');
console.log('files.js:', Object.keys(files).length, 'files');
