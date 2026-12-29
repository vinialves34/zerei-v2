import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.spec.ts', 'api/**/*.spec.ts', 'tests/unit/**/*.spec.ts'],
          exclude: configDefaults.exclude,
        },
      },
      {
        // Precisa dos emuladores: use `npm run test:rules`.
        extends: true,
        test: { name: 'rules', environment: 'node', include: ['tests/rules/**/*.spec.ts'] },
      },
    ],
  },
})
