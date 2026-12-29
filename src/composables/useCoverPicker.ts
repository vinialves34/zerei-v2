import { onScopeDispose, ref, type Ref } from 'vue'
import { searchRawg } from '@/data/rawg'
import type { RawgResult } from '@/domain/rawg'
import type { Cover } from '@/domain/types'

/** Busca a capa na RAWG enquanto o título é digitado. */
export function useCoverPicker(title: Ref<string>, cover: Ref<Cover>) {
  const results = ref<RawgResult[]>([])
  const open = ref(false)
  const loading = ref(false)
  const unavailable = ref(false)

  let timer: ReturnType<typeof setTimeout> | undefined
  let controller: AbortController | undefined

  function cancel() {
    clearTimeout(timer)
    controller?.abort()
    controller = undefined
    loading.value = false
  }

  function onTitleInput() {
    cancel()

    if (title.value.trim().length < 2) {
      results.value = []
      open.value = false
      return
    }

    loading.value = true
    timer = setTimeout(search, 300)
  }

  async function search() {
    const current = new AbortController()
    controller = current

    try {
      const found = await searchRawg(title.value.trim(), current.signal)
      if (current.signal.aborted) return
      results.value = found
      unavailable.value = false
    } catch {
      if (current.signal.aborted) return
      results.value = []
      unavailable.value = true
    }

    loading.value = false
    open.value = true
  }

  function choose(result: RawgResult) {
    cancel()
    title.value = result.name
    cover.value = result.coverUrl
      ? { rawgId: result.id, coverUrl: result.coverUrl }
      : { rawgId: null, coverUrl: null }
    open.value = false
  }

  /** Um link informado à mão deixa de ser o da RAWG. */
  function setCoverUrl(url: string) {
    cover.value = { rawgId: null, coverUrl: url.trim() || null }
  }

  onScopeDispose(cancel)

  return { results, open, loading, unavailable, onTitleInput, choose, setCoverUrl }
}
