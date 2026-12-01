const [site, commit] = process.argv.slice(2);
if (!site || !/^[a-f0-9]{40}$/i.test(commit ?? '')) {
  console.error('Usage: npm run check:deployment -- <live-URL> <full-commit-SHA>');
  process.exit(1);
}

try {
  const response = await fetch(site, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Server returned HTTP ${response.status}.`);
  const html = await response.text();
  if (!/<canvas\b[^>]*\bid="gameCanvas"/.test(html)) {
    throw new Error('The live page does not contain the DevOps Runner canvas.');
  }
  const deployed = html.match(/<meta name="deployment-commit" content="([a-f0-9]{40})">/)?.[1];
  if (deployed !== commit.toLowerCase()) {
    throw new Error(`Expected commit ${commit}. Live commit is ${deployed ?? 'missing'}.`);
  }
  console.log(`DevOps Runner is serving commit ${deployed} at ${response.url}.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
