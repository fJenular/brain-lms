const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const patterns = [/\bDialog\.Overlay\b/g, /\bDialog\.Backdrop\b/g, /\bDialog\.Panel\b/g, /\bDialog\.Title\b/g];
const exts = ['.ts', '.tsx', '.js', '.jsx'];
const ignoreDirs = ['node_modules', '.next', 'out', 'dist', 'scripts'];

function walk(dir) {
  const list = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (ignoreDirs.includes(name)) continue;
      list.push(...walk(full));
    } else {
      if (exts.includes(path.extname(name))) list.push(full);
    }
  }
  return list;
}

const files = walk(root);
let found = 0;
for (const file of files) {
  const rel = path.relative(root, file);
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    patterns.forEach((re) => {
      if (re.test(line)) {
        console.error(`${rel}:${i + 1}: ${line.trim()}`);
        found++;
      }
      re.lastIndex = 0;
    });
  }
}

if (found > 0) {
  console.error(`\nFound ${found} occurrences of deprecated/invalid HeadlessUI Dialog usage. Please use DialogBackdrop / DialogPanel / DialogTitle instead.`);
  process.exit(2);
} else {
  console.log('OK: No deprecated Dialog usage found.');
}
