// Packs the built site (site/benchline/dist) into the Worker: node workers/benchline/build.mjs
// Run node site/benchline/src/build.mjs first.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '../../site/benchline/dist');
const files = {};
for (const f of fs.readdirSync(dist)) files[f] = fs.readFileSync(path.join(dist, f), 'utf8');
fs.writeFileSync(path.join(here, 'src/files.js'), '// Built from site/benchline/dist by build.mjs. Do not edit.\nexport default ' + JSON.stringify(files) + ';\n');
console.log('files.js:', Object.keys(files).length, 'files');
