import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { defineStore } from 'pinia'
import { ref, shallowRef, watch } from 'vue'
import { auth, db } from '@/data/firebase'

/** "denied" é a conta que entrou, mas não está na lista de liberados. */
export type AuthStatus = 'loading' | 'signed-out' | 'denied' | 'error' | 'ready'

export const useAuthStore = defineStore('auth', () => {
  const user = shallowRef<User | null>(null)
  const status = ref<AuthStatus>('loading')

  async function checkAccess() {
    const current = auth.currentUser
    user.value = current

    if (!current) {
      status.value = 'signed-out'
      return
    }

    status.value = 'loading'
    let next: AuthStatus

    try {
      const allowed = await getDoc(doc(db, 'allowedEmails', current.email ?? '-'))
      next = allowed.exists() ? 'ready' : 'denied'
    } catch (error) {
      console.error(error)
      next = 'error'
    }

    // A conta pode ter mudado durante a consulta.
    if (auth.currentUser === current) status.value = next
  }

  onAuthStateChanged(auth, checkAccess)

  /** Espera a primeira resposta do Firebase, para o roteador decidir. */
  function settled(): Promise<void> {
    if (status.value !== 'loading') return Promise.resolve()

    return new Promise((resolve) => {
      const stop = watch(status, (value) => {
        if (value === 'loading') return
        stop()
        resolve()
      })
    })
  }

  async function signIn() {
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })

    await signInWithPopup(auth, provider)
  }

  const signOut = () => firebaseSignOut(auth)

  return { user, status, checkAccess, settled, signIn, signOut }
})
