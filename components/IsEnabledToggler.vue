<template>
  <n-switch v-model:value="active">
  </n-switch>
</template>

<script setup lang="ts">
import { NSwitch, useMessage } from 'naive-ui'
import { clientService } from '~/core/services/client.service'

const active = defineModel<boolean>()
const toast = useMessage()

const props = defineProps<{
  clientId: string
}>()

watch(active, async () => {
  if (active.value) {
    try {
      await clientService.enable({
        clientId: props.clientId,
      })
      toast.success('Client enabled successfully')
    } catch {
      toast.error('Could not enable the client')
    }
    return
  }

  try {
    await clientService.disable({
      clientId: props.clientId,
    })
    toast.success('Client disabled successfully')
  } catch {
    toast.error('Could not disable the client')
  }
})
</script>

<style scoped></style>
