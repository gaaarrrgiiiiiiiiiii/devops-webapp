import { createHash } from 'node:crypto';
import { lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../index.html', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const commit = process.env.COMMIT_REF || process.env.GITHUB_SHA;
let html = (await readFile(source, 'utf8')).replace(/\r\n?/g, '\n');

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) throw new Error('Expected exactly one inline game script.');
const hash = createHash('sha256').update(scripts[0][1]).digest('base64');
const policy = [
  "default-src 'none'",
  "script-src 'sha256-" + hash + "'",
  "style-src 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
html = html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`);

if (commit) {
  if (!/^[a-f0-9]{40}$/i.test(commit)) {
    throw new Error('Expected a full Git commit SHA.');
  }
  const marked = html.replace('</head>', `    <meta name="deployment-commit" content="${commit.toLowerCase()}">\n</head>`);
  if (marked === html) throw new Error('Unable to add the deployment commit to index.html.');
  html = marked;
}

await mkdir(output, { recursive: true });
const entries = await readdir(output);
if (!(await lstat(output)).isDirectory() || entries.some(name => name !== 'index.html'))
  throw new Error('The publish folder must contain only the generated index.html.');
if (entries.length && !(await lstat(new URL('index.html', output))).isFile())
  throw new Error('The generated index.html must be a regular file.');
await writeFile(new URL('index.html', output), html);
