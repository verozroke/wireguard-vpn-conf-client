<template>
  <main class="mx-auto max-w-2xl px-4 py-10">
    <PageHead
      title="Your devices"
      text="Scan the QR code in the WireGuard app or download the file."
    />
    <div v-if="clients.length" class="flex flex-col gap-4">
      <ClientCard
        v-for="(client, i) in clients"
        :key="client.id"
        :client
        @update="clients[i] = $event"
      />
    </div>
    <p v-else-if="isLoaded" class="text-slate-600">
      You have no devices yet. Ask the admin to add one.
    </p>
  </main>
</template>

<script setup lang="ts">
import { useMessage } from 'naive-ui'
import { clientService } from '~/core/services/client.service'
import { useUserStore } from '~/core/stores/UserStore'
import type { Client } from '~/core/types/client'

const userStore = useUserStore()
const toast = useMessage()
const clients = ref<Client[]>([])
const isLoaded = ref(false)

onMounted(async () => {
  await userStore.getUser()
  if (!userStore.user) return
  try {
    clients.value = await clientService.myClients(userStore.user.id)
  } catch {
    toast.error('Could not fetch clients')
  } finally {
    isLoaded.value = true
  }
})
</script>
