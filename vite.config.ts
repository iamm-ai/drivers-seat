import fs from 'fs';
import path from 'path';
import {buildSync} from 'esbuild';
import {defineConfig} from 'vite';

const STATIC_FILES = ['index.html', 'test.html', 'ai-layer.js', 'ai-layer.css', 'design.css', 'road-preview.png'];

function getDataPackFiles(rootDir: string): string[] {
  return fs
    .readdirSync(rootDir)
    .filter(
      (name) =>
        (name.startsWith('narration-') || name.startsWith('video-')) &&
        name.endsWith('.json'),
    );
}

export default defineConfig(() => {
  const rootDir = __dirname;

  return {
    plugins: [
      {
        name: 'copy-static-app-files-to-dist',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          if (!fs.existsSync(distDir)) {
            fs.mkdirSync(distDir, {recursive: true});
          }

          const filesToCopy = [...STATIC_FILES, ...getDataPackFiles(rootDir)];
          for (const fileName of filesToCopy) {
            const srcPath = path.resolve(rootDir, fileName);
            if (fs.existsSync(srcPath)) {
              fs.copyFileSync(srcPath, path.resolve(distDir, fileName));
            }
          }

          // Bundle the standalone Three.js 3D Scenario Explorer ESM module into dist/three-explorer.js
          const threeEntry = path.resolve(rootDir, 'src/three-explorer.ts');
          if (fs.existsSync(threeEntry)) {
            buildSync({
              entryPoints: [threeEntry],
              bundle: true,
              format: 'esm',
              target: 'es2022',
              minify: true,
              outfile: path.resolve(distDir, 'three-explorer.js'),
            });
          }
        },
      },
    ],
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
