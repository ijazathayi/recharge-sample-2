import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

type Req = {
  method?: string
  originalUrl?: string
  url?: string
  headers: Record<string, string | string[] | undefined>
  query?: Record<string, string>
  body?: unknown
}
type Res = {
  statusCode: number
  headersSent?: boolean
  setHeader: (name: string, value: string) => void
  end: (body?: string) => void
}
type Handler = (req: Req, res: Res) => unknown

/**
 * Serves the api/ serverless handlers while `npm run dev` is running, so local
 * development has real OTP login, wallet and saved recharges without needing
 * `vercel dev`. On Vercel the same files run as functions — nothing extra ships.
 */
function localApi(): Plugin {
  return {
    name: 'recharge-local-api',
    configureServer(server) {
      const root = server.config.root
      const env = loadEnv(server.config.mode, root, '')
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) process.env[key] = value
      }

      server.middlewares.use((req, res, next) => {
        const url = req.originalUrl || req.url || ''
        if (!url.startsWith('/api/')) return next()

        void (async () => {
          const parsed = new URL(url, 'http://127.0.0.1')
          const route = parsed.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '')
          const file = [
            resolve(root, 'api', `${route}.js`),
            resolve(root, 'api', route, 'index.js'),
          ].find((candidate) => existsSync(candidate))

          const fail = (status: number, message: string) => {
            res.statusCode = status
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: message }))
          }

          if (!file) return fail(404, `No API route for /api/${route}`)

          try {
            const mod = (await import(pathToFileURL(file).href)) as { default?: unknown }
            if (typeof mod.default !== 'function') return fail(500, 'Route has no handler')

            const apiReq = req as unknown as Req
            apiReq.query = Object.fromEntries(parsed.searchParams)
            if (req.method && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
              const chunks: Buffer[] = []
              for await (const chunk of req as unknown as AsyncIterable<Buffer>) chunks.push(chunk)
              const raw = Buffer.concat(chunks).toString('utf8')
              const type = String(req.headers['content-type'] || '')
              apiReq.body = type.includes('application/json') && raw ? JSON.parse(raw) : raw
            }

            await (mod.default as Handler)(apiReq, res as unknown as Res)
          } catch (err) {
            if (!res.headersSent) fail(500, String((err as Error)?.message || err))
          }
        })()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localApi()],
  server: { host: '127.0.0.1', port: 5173, strictPort: false },
})
