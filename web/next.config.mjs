import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
export default {
  // the repo root has its own package.json (it just runs this app), so tell Next.js this folder is the root
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};
