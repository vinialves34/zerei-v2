import { ref } from 'vue'

/** Controla o envio de um formulário: trava o botão e mostra a falha ao gravar. */
export function useSubmit() {
  const busy = ref(false)
  const failure = ref('')

  /** Devolve se a gravação deu certo. */
  async function submit(action: () => Promise<unknown>): Promise<boolean> {
    if (busy.value) return false

    busy.value = true
    failure.value = ''

    try {
      await action()
      return true
    } catch (error) {
      console.error(error)
      failure.value = 'Não foi possível salvar. Confira a conexão e tente de novo.'
      return false
    } finally {
      busy.value = false
    }
  }

  return { busy, failure, submit }
}
