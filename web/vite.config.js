import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { readFile, writeFile, rename } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

// The altar (what you own) is kept in data/altar.csv. The dev and preview servers
// read and write it at /api/altar; a static build falls back to browser storage.
const ALTAR_FILE = fileURLToPath(new URL('../data/altar.csv', import.meta.url))

function altarFile() {
  const handler = async (req, res, next) => {
    if (req.url !== '/api/altar') return next()
    res.setHeader('X-Altar-File', 'data/altar.csv')
    try {
      if (req.method === 'GET') {
        const text = await readFile(ALTAR_FILE, 'utf8').catch((e) => (e.code === 'ENOENT' ? null : Promise.reject(e)))
        res.setHeader('X-Altar-Exists', text === null ? '0' : '1')
        res.setHeader('Content-Type', 'text/csv; charset=utf-8')
        return res.end(text ?? '')
      }
      if (req.method === 'PUT') {
        let body = ''
        for await (const chunk of req) body += chunk
        // Write a temp file then rename, so a crash never leaves a half-written CSV.
        await writeFile(ALTAR_FILE + '.tmp', body, 'utf8')
        await rename(ALTAR_FILE + '.tmp', ALTAR_FILE)
        res.statusCode = 204
        return res.end()
      }
      res.statusCode = 405
      res.end()
    } catch (e) {
      res.statusCode = 500
      res.end(String(e))
    }
  }
  return {
    name: 'altar-file',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), altarFile()],
  build: { chunkSizeWarningLimit: 1500 },
})
