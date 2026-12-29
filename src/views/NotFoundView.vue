<script setup lang="ts">
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
</script>

<template>
  <AppPage title="Não encontrado" hide-header>
    <AppCard>
      <EmptyState title="Não encontrado" description="Este endereço não existe ou foi removido.">
        <AppButton :to="{ name: 'dashboard' }">Ir para o painel</AppButton>
      </EmptyState>
    </AppCard>
  </AppPage>
</template>
