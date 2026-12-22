// Tiny build script (esbuild): bundles src/main.jsx, copies public/ and index.html into dist/.
import { build, context } from 'esbuild';
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';

const watch = process.argv.includes('--watch');

// read .env (KEY=VALUE) without extra dependencies; real environment variables win
const env = {};
try {
  for (const line of (await readFile('.env', 'utf8')).split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trim().startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* no .env: local demo mode */ }
const pick = (k) => process.env[k] || env[k] || '';
const opts = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  outdir: 'dist/assets',
  entryNames: 'app',
  jsx: 'automatic',
  loader: { '.jsx': 'jsx' },
  minify: !watch,
  sourcemap: watch,
  target: ['es2020'],
  define: {
    'process.env.NODE_ENV': watch ? '"development"' : '"production"',
    'process.env.SUPABASE_URL': JSON.stringify(pick('SUPABASE_URL') || pick('VITE_SUPABASE_URL')),
    'process.env.SUPABASE_ANON_KEY': JSON.stringify(
      pick('SUPABASE_ANON_KEY') || pick('SUPABASE_PUBLISHABLE_KEY') || pick('VITE_SUPABASE_PUBLISHABLE_KEY') || pick('VITE_SUPABASE_ANON_KEY')),
  },
  logLevel: 'info',
};

async function copyStatic() {
  await mkdir('dist', { recursive: true });
  await cp('public', 'dist', { recursive: true });
  await writeFile('dist/index.html', await readFile('index.html', 'utf8'));
}

if (watch) {
  await rm('dist', { recursive: true, force: true });
  await copyStatic();
  const ctx = await context(opts);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'dist', port: 5173 });
  console.log(`\n  PAXATA dev server: http://localhost:${port}\n`);
} else {
  await rm('dist', { recursive: true, force: true });
  await copyStatic();
  await build(opts);
}
