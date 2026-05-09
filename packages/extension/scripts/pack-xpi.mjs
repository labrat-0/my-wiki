#!/usr/bin/env node
// Pack dist-firefox/ into a .xpi (zip) for Firefox sideload.
// Usage: node scripts/pack-xpi.mjs [output-name]

import { readFileSync, statSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));
const sourceDir = join(__dirname, '..', 'dist-firefox');

if (!existsSync(sourceDir)) {
  console.error(`✗ ${sourceDir} not found — run "pnpm build:firefox" first.`);
  process.exit(1);
}

const outName = process.argv[2] ?? `my-wiki-${pkg.version}.xpi`;
const outDir = join(__dirname, '..', 'dist-xpi');
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, outName);

const zip = new JSZip();
let count = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const st = statSync(abs);
    if (st.isDirectory()) {
      walk(abs);
    } else if (!name.endsWith('.map')) {
      const rel = relative(sourceDir, abs).split(/[\\/]+/).join('/');
      zip.file(rel, readFileSync(abs));
      count++;
    }
  }
}

walk(sourceDir);

const buf = await zip.generateAsync({
  type: 'nodebuffer',
  compression: 'DEFLATE',
  compressionOptions: { level: 9 },
});
writeFileSync(outPath, buf);

const sizeMB = (buf.length / 1024 / 1024).toFixed(2);
console.log(`✓ packed ${count} files → ${outPath}`);
console.log(`  ${sizeMB} MB`);
console.log('');
console.log('Sideload (Firefox Developer Edition / Nightly only, unsigned):');
console.log('  about:config → xpinstall.signatures.required = false');
console.log(`  about:addons → gear icon → Install Add-on From File... → ${outPath}`);
console.log('');
console.log('Or for a temporary load (any Firefox):');
console.log('  about:debugging#/runtime/this-firefox → Load Temporary Add-on');
console.log(`  Pick: ${outPath}`);
