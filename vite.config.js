import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);
const AUDIO_EXTS = new Set(['.mp3', '.ogg', '.wav', '.m4a']);

function scanPublicDir(rootDir, subdir, validExts) {
  const targetDir = path.resolve(rootDir, 'public', subdir);
  if (!fs.existsSync(targetDir)) return [];
  return fs
    .readdirSync(targetDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && validExts.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => `/${subdir}/${entry.name}`)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function publicAssetsPlugin() {
  const virtualId = 'virtual:public-assets';
  const resolvedId = '\0' + virtualId;
  let rootDir = process.cwd();

  return {
    name: 'vite-plugin-public-assets',
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === virtualId) return resolvedId;
      return null;
    },
    load(id) {
      if (id !== resolvedId) return null;
      const allImages = scanPublicDir(rootDir, 'images', IMAGE_EXTS);
      const santaFace =
        allImages.find((p) => /^\/images\/santa-face\./i.test(p)) || null;
      const holdHands =
        allImages.find((p) => /^\/images\/hold-hands\./i.test(p)) || null;
      const images = allImages.filter((p) => !/^\/images\/santa-face\./i.test(p));
      const music = scanPublicDir(rootDir, 'music', AUDIO_EXTS);

      return [
        `export const discoveredImages = ${JSON.stringify(images, null, 2)};`,
        `export const discoveredSantaFace = ${JSON.stringify(santaFace)};`,
        `export const discoveredHoldHands = ${JSON.stringify(holdHands)};`,
        `export const discoveredMusic = ${JSON.stringify(music, null, 2)};`,
      ].join('\n');
    },
  };
}

export default defineConfig({
  plugins: [react(), publicAssetsPlugin()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
