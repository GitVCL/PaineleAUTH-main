// Build com esbuild — UM entrypoint (a API). O auth-service não tem worker.
// `packages: 'external'` mantém as dependências de node_modules fora do bundle.
// As entidades TypeORM declaram tipos de coluna EXPLÍCITOS, então a ausência de
// `emitDecoratorMetadata` no esbuild não é um problema.
import { build } from 'esbuild';

await build({
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  sourcemap: true,
  packages: 'external',
  logLevel: 'info',
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
});
