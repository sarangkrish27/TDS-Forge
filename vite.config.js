import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createGradeMiddleware, DEFAULT_MODEL } from './server/grade-subjective.mjs'

// https://vite.dev/config/
//
// AI grading security: GEMINI_API_KEY / GEMINI_MODEL are read here, in Node,
// via loadEnv with an empty prefix so .env values are available to the local
// grading endpoint. They deliberately have NO VITE_ prefix — Vite only
// exposes VITE_* variables to browser code, so the key can never be baked
// into the client bundle. Never rename them to VITE_* and never pass them
// through `define`.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gradeMiddleware = createGradeMiddleware({
    apiKey: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '',
    model: env.GEMINI_MODEL || process.env.GEMINI_MODEL || DEFAULT_MODEL,
  })
  const geminiGradingPlugin = {
    name: 'tds-forge-gemini-grading',
    configureServer(server) {
      server.middlewares.use(gradeMiddleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(gradeMiddleware)
    },
  }
  return {
    plugins: [vue(), geminiGradingPlugin],
  }
})
