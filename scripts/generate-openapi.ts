import { writeFileSync } from 'fs';
import { resolve } from 'path';

import { buildOpenApiDocument } from '../src/lib/openapi';

const doc = buildOpenApiDocument();
const out = resolve(process.cwd(), 'openapi.json');
writeFileSync(out, `${JSON.stringify(doc, null, 2)}\n`);
console.log(`Wrote ${out}`);
