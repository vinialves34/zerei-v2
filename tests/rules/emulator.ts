import { readFileSync } from 'node:fs'
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, setDoc, type Firestore } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach } from 'vitest'
import type { PlaythroughAttributes } from '@/domain/types'

export const OWNER = 'ana'
export const NO_COVER = { rawgId: null, coverUrl: null }
export const COVER = { rawgId: 7, coverUrl: 'https://media.rawg.io/hades.jpg' }
export const ATTRIBUTES: PlaythroughAttributes = {
  completedAt: '2026-03-15',
  platform: 'switch',
  rating: 5,
  completionLevel: 'full',
}

/** Cada arquivo usa um projeto próprio, para rodarem em paralelo no mesmo emulador. */
export function useEmulator(projectId: string) {
  let environment: Awaited<ReturnType<typeof initializeTestEnvironment>>

  beforeAll(async () => {
    environment = await initializeTestEnvironment({
      projectId,
      firestore: {
        rules: readFileSync('firestore.rules', 'utf8'),
        host: '127.0.0.1',
        port: 8080,
      },
    })
  })

  beforeEach(async () => {
    await environment.clearFirestore()
    await environment.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore() as unknown as Firestore
      await setDoc(doc(db, 'allowedEmails/ana@exemplo.com'), {})
      await setDoc(doc(db, 'allowedEmails/bia@exemplo.com'), {})
    })
  })

  afterAll(() => environment.cleanup())

  return {
    as: (uid: string, token: object = {}) =>
      environment
        .authenticatedContext(uid, {
          email: `${uid}@exemplo.com`,
          email_verified: true,
          ...token,
        })
        .firestore() as unknown as Firestore,
    anonymous: () => environment.unauthenticatedContext().firestore() as unknown as Firestore,
  }
}
