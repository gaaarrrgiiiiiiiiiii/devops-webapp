import { mkdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../index.html', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const commit = process.env.COMMIT_REF || process.env.GITHUB_SHA;
let html = await readFile(source, 'utf8');

if (commit) {
  if (!/^[a-f0-9]{40}$/i.test(commit)) {
    throw new Error('Expected a full Git commit SHA.');
  }
  const marked = html.replace('</head>', `    <meta name="deployment-commit" content="${commit.toLowerCase()}">\n</head>`);
  if (marked === html) throw new Error('Unable to add the deployment commit to index.html.');
  html = marked;
}

await mkdir(output, { recursive: true });
await writeFile(new URL('index.html', output), html);
