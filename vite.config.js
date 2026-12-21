import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { generateQuestionsWithGemini } from './api/generate-questions.js'

function localApiPlugin(env) {
  return {
    name: 'pintarsd-local-api',
    configureServer(server) {
      server.middlewares.use('/api/generate-questions', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        let rawBody = ''
        req.on('data', (chunk) => {
          rawBody += chunk
        })
        req.on('end', async () => {
          try {
            const payload = rawBody ? JSON.parse(rawBody) : {}
            const apiKey =
              payload.apiKey ||
              env.GEMINI_API_KEY ||
              env.VITE_GEMINI_API_KEY ||
              process.env.GEMINI_API_KEY
            const { questions, model } = await generateQuestionsWithGemini(
              { ...payload, model: payload.model || env.GEMINI_MODEL },
              apiKey
            )
            res.statusCode = 200
            res.end(JSON.stringify({ questions, model }))
          } catch (err) {
            res.statusCode = err?.statusCode || 500
            res.end(JSON.stringify({ error: err?.message || 'Gagal memanggil Gemini API.' }))
          }
        })
      })
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [vue(), tailwindcss(), localApiPlugin(env)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    test: {
      environment: 'node'
    }
  }
})
