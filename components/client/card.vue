<template>
  <article
    class="w-full rounded-xl border border-slate-200 bg-white p-5"
    :class="{ 'opacity-60': !client.isEnabled }"
  >
    <ClientEditModal v-model="showModal" :client="client" @edit="editClient" />
    <QRCodeModal v-model="qrCodeModal" :qrcode="qrCodeImage" />
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold text-slate-800">{{ client.name }}</h2>
        <p class="mt-1 text-slate-600">
          {{ client.clientIp
          }}<template v-if="client.subnet"
            >, subnet {{ client.subnet.name }}</template
          >
        </p>
        <p v-if="!client.isEnabled" class="mt-1 text-slate-600">
          Switched off by the admin
        </p>
      </div>
      <NButton size="small" @click="showModal = true">Rename</NButton>
    </div>
    <div class="mt-5 flex flex-wrap gap-2">
      <NButton type="primary" @click="getQRCode">Show QR code</NButton>
      <NButton @click="downloadConfig">Download configuration</NButton>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Client } from '~/core/types/client'
import { NButton, useMessage } from 'naive-ui'
import { clientService } from '~/core/services/client.service'
import { apiDetail } from '~/core/token'

const showModal = ref(false)
const qrCodeModal = ref(false)
const qrCodeImage = ref<string>('')
const toast = useMessage()
const props = defineProps<{
  client: Client
}>()
const emit = defineEmits<{ update: [client: Client] }>()

const editClient = async (formInput: { name: string }) => {
  try {
    const newClient = await clientService.edit(
      props.client.id,
      { name: formInput.name, clientIp: props.client.clientIp },
      'name'
    )
    emit('update', newClient)
    showModal.value = false
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not edit client.')
  }
}

const downloadConfig = async () => {
  try {
    toast.success(await clientService.configuration(props.client.id))
  } catch {
    toast.error('Could not download configuration.')
  }
}

const getQRCode = async () => {
  try {
    qrCodeImage.value = await clientService.qrcode(props.client.id)
    qrCodeModal.value = true
  } catch {
    toast.error('Could not get the QR code.')
  }
}
</script>
