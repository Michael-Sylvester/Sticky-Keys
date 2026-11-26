/* ============================================================================
   BUILD — zero dependencies. Inlines every <script src> between the
   BUILD:SCRIPTS markers into one file: dist/index.html

   That single file is what you upload to itch.io. Run:  node build.mjs
   ========================================================================= */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const START = '<!-- BUILD:SCRIPTS -->';
const END = '<!-- /BUILD:SCRIPTS -->';

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const a = html.indexOf(START);
const b = html.indexOf(END);
if (a < 0 || b < 0) {
  console.error('build: could not find the BUILD:SCRIPTS markers in index.html');
  process.exit(1);
}

const block = html.slice(a + START.length, b);
const srcRe = /<script\s+src="([^"]+)"\s*><\/script>/g;

const files = [];
let m;
while ((m = srcRe.exec(block)) !== null) files.push(m[1]);

if (!files.length) {
  console.error('build: no <script src="..."> tags found between the markers');
  process.exit(1);
}

let bundle = '';
let bytes = 0;
for (const rel of files) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) {
    console.error('build: missing source file', rel);
    process.exit(1);
  }
  const code = fs.readFileSync(abs, 'utf8');
  bytes += Buffer.byteLength(code);
  bundle += `\n/* ---- ${rel} ${'-'.repeat(Math.max(0, 60 - rel.length))} */\n`;
  bundle += code.replace(/<\/script>/gi, '<\\/script>'); // never let a literal end a tag
}

const out = html.slice(0, a + START.length) +
  '\n<script>\n' + bundle + '\n</script>\n' +
  html.slice(b);

fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'dist', 'index.html'), out, 'utf8');

const kb = (Buffer.byteLength(out) / 1024).toFixed(1);
console.log(`build: ${files.length} modules -> dist/index.html  (${kb} KB, ${(bytes / 1024).toFixed(1)} KB of js)`);

/* the recorded sounds travel with the build: dist/index.html is not self
   contained for audio, so the folder is copied alongside it */
try {
  fs.cpSync('assets', 'dist/assets', { recursive: true });
  console.log('build: assets -> dist/assets');
} catch (e) {
  console.log('build: no assets to copy');
}
