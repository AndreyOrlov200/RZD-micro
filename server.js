import express from 'express'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const envFile = path.join(root, '.env')

if (existsSync(envFile)) {
  loadEnvFile(envFile)
}

const dist = path.join(root, 'dist')
const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT) || 43100
const trains = JSON.parse(await readFile(path.join(root, 'data', 'trains.json'), 'utf8')).trains
const app = express()

app.disable('x-powered-by')
app.get('/api/health', (_request, response) => response.json({ ok: true }))
app.get('/api/trains', (_request, response) => response.json(trains))
app.use('/api', (_request, response) => response.status(404).json({ error: 'API endpoint not found' }))

if (production) {
  app.use(express.static(dist))
  app.get('/{*splat}', (_request, response) => response.sendFile('index.html', { root: dist }))
} else {
  const { createServer } = await import('vite')
  const vite = await createServer({
    root,
    appType: 'spa',
    server: { middlewareMode: true },
  })
  app.use(vite.middlewares)
}

app.listen(port, () => {
  console.log(`Турпоезда: http://localhost:${port}`)
})
