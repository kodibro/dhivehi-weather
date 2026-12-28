// Copies the site into www/ and replaces CDN links with bundled local copies,
// so the APK works without unpkg / jsdelivr being reachable.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const www = path.join(root, 'www');

const SKIP_NAMES = new Set([
  'node_modules', 'www', 'android', 'scripts', 'assets', 'resources',
  'package.json', 'package-lock.json', 'capacitor.config.json',
  'README.md', 'LICENSE'
]);
const SKIP_EXT = new Set(['.apk', '.aab', '.exe', '.zip', '.jks', '.keystore']);

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

for (const e of fs.readdirSync(root, { withFileTypes: true })) {
  if (e.name.startsWith('.') || SKIP_NAMES.has(e.name)) continue;
  if (e.isFile() && SKIP_EXT.has(path.extname(e.name).toLowerCase())) continue;
  fs.cpSync(path.join(root, e.name), path.join(www, e.name), { recursive: true });
}

// Vendor libraries from npm (pinned versions)
const vendor = path.join(www, 'vendor');
fs.mkdirSync(path.join(vendor, 'leaflet'), { recursive: true });
const nm = (p) => path.join(root, 'node_modules', p);
fs.cpSync(nm('leaflet/dist/leaflet.css'), path.join(vendor, 'leaflet/leaflet.css'));
fs.cpSync(nm('leaflet/dist/leaflet.js'), path.join(vendor, 'leaflet/leaflet.js'));
fs.cpSync(nm('leaflet/dist/images'), path.join(vendor, 'leaflet/images'), { recursive: true });
fs.cpSync(nm('hls.js/dist/hls.min.js'), path.join(vendor, 'hls.min.js'));

// Rewrite CDN URLs in index.html
const indexPath = path.join(www, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error('ERROR: index.html not found in repo root.');
  process.exit(1);
}
let html = fs.readFileSync(indexPath, 'utf8');
const rules = [
  ['leaflet css', /https:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net\/npm)\/leaflet@[\d.]+\/dist\/leaflet\.css/g, 'vendor/leaflet/leaflet.css'],
  ['leaflet js', /https:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net\/npm)\/leaflet@[\d.]+\/dist\/leaflet\.js/g, 'vendor/leaflet/leaflet.js'],
  ['hls.js', /https:\/\/cdn\.jsdelivr\.net\/npm\/hls\.js@[\d.]+\/dist\/hls\.min\.js/g, 'vendor/hls.min.js']
];
for (const [label, re, to] of rules) {
  const n = (html.match(re) || []).length;
  html = html.replace(re, to);
  console.log(`${label}: ${n} reference(s) rewritten -> ${to}`);
  if (n === 0) console.warn(`WARNING: no ${label} CDN reference found`);
}
fs.writeFileSync(indexPath, html);
console.log('www/ ready');
