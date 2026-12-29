import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'

/** Serve a função da Vercel em desenvolvimento, sem precisar da CLI nem de conta. */
function vercelFunction(path: string): Plugin {
  return {
    name: 'vercel-function',
    configureServer(server) {
      Object.assign(process.env, {
        ...loadEnv(server.config.mode, server.config.root, ''),
        ...process.env,
      })

      server.middlewares.use(path, async (req, res) => {
        const handler = await server.ssrLoadModule(`${path}.ts`)
        const response: Response = await handler.GET(
          new Request(new URL(req.originalUrl ?? '/', 'http://localhost'), {
            headers: { authorization: req.headers.authorization ?? '' },
          }),
        )

        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(await response.text())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss(), vueDevTools(), vercelFunction('/api/rawg-search')],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
