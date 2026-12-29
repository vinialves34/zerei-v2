<script setup lang="ts">
import { FirebaseError } from 'firebase/app'
import { ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import type { IconName } from '@/components/ui/icons'
import AppLogo from '@/components/ui/AppLogo.vue'
import FieldError from '@/components/ui/FieldError.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import { useAuthStore } from '@/stores/auth'

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'trophy',
    title: 'Zeradas e rejogadas',
    text: 'Data, plataforma, nota e nível de conclusão: história, 100% ou platina.',
  },
  {
    icon: 'bookmark',
    title: 'Backlog',
    text: 'Guarde os jogos que quer zerar e acompanhe o que está jogando agora.',
  },
  {
    icon: 'calendar',
    title: 'Linha do tempo',
    text: 'Quantos jogos você zerou em cada ano, mês a mês.',
  },
]

const auth = useAuthStore()
const failure = ref('')

document.title = 'Zerei'

async function signIn() {
  failure.value = ''

  try {
    await auth.signIn()
  } catch (error) {
    const code = error instanceof FirebaseError ? error.code : ''

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return

    console.error(error)
    failure.value =
      code === 'auth/popup-blocked'
        ? 'O navegador bloqueou a janela do Google. Libere os pop-ups deste site e tente de novo.'
        : 'Não foi possível entrar. Tente de novo.'
  }
}
</script>

<template>
  <div class="mx-auto flex min-h-screen max-w-5xl flex-col px-4 sm:px-6 lg:px-8">
    <header class="flex items-center justify-between py-6">
      <span class="flex items-center gap-3 text-lg font-semibold"><AppLogo />Zerei</span>
      <ThemeToggle />
    </header>

    <main class="flex flex-1 flex-col justify-center py-12">
      <p class="text-sm font-medium text-accent">Seu diário de jogos zerados</p>
      <h1 class="mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Registre tudo o que você zerou e veja sua jornada ano a ano.
      </h1>
      <p class="mt-4 max-w-xl text-lg text-muted">
        Cadastre cada zerada com data, plataforma e nota, e mantenha uma lista dos jogos que ainda
        quer zerar.
      </p>

      <AppCard v-if="auth.status === 'denied'" class="mt-8 max-w-xl p-5" role="alert">
        <h2 class="font-medium">Acesso não liberado</h2>
        <p class="mt-1 text-sm text-muted">
          A conta {{ auth.user?.email }} ainda não pode usar o Zerei. Peça a liberação a quem
          administra o sistema ou entre com outra conta.
        </p>
        <div class="mt-4 flex flex-wrap gap-2">
          <AppButton @click="signIn">Usar outra conta</AppButton>
          <AppButton variant="ghost" @click="auth.checkAccess">Verificar de novo</AppButton>
        </div>
      </AppCard>

      <AppCard v-else-if="auth.status === 'error'" class="mt-8 max-w-xl p-5" role="alert">
        <h2 class="font-medium">Não foi possível verificar o seu acesso</h2>
        <p class="mt-1 text-sm text-muted">Confira a conexão e tente de novo.</p>
        <AppButton class="mt-4" @click="auth.checkAccess">Tentar de novo</AppButton>
      </AppCard>

      <div v-else class="mt-8">
        <AppButton class="px-6 py-3" :disabled="auth.status === 'loading'" @click="signIn">
          Entrar com Google
        </AppButton>
      </div>
      <FieldError :message="failure" />

      <div class="mt-16 grid gap-4 sm:grid-cols-3">
        <AppCard v-for="feature in FEATURES" :key="feature.title" class="p-5">
          <AppIcon :name="feature.icon" class="size-6 text-accent" />
          <h2 class="mt-3 font-medium">{{ feature.title }}</h2>
          <p class="mt-1 text-sm text-muted">{{ feature.text }}</p>
        </AppCard>
      </div>
    </main>
  </div>
</template>
