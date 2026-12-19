// Tiny build script (esbuild): bundles src/main.jsx, copies public/ and index.html into dist/.
import { build, context } from 'esbuild';
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';

const watch = process.argv.includes('--watch');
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
  define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"' },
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
