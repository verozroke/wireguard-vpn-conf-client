<template>
  <n-modal
    v-model:show="model"
    preset="card"
    class="w-[600px] max-w-[calc(100vw-24px)]"
    :title="`Scan to get the configuration`"
    :bordered="false"
    size="medium"
  >
    <img
      v-if="qrcode.startsWith('data:')"
      class="mx-auto"
      alt="QR code with the configuration"
      :src="qrcode"
    />
    <div v-else class="flex flex-col items-center gap-4">
      <NQrCode :value="qrcode" :size="260" error-correction-level="L" />
      <p class="text-center text-slate-600">
        Demo code. The keys and the server inside are not real.
      </p>
    </div>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <NButton secondary strong type="error" @click="model = false">
          <template #icon>
            <Icon name="mdi:close" />
          </template>
          Close
        </NButton>
      </div>
    </template>
  </n-modal>
</template>

<script setup lang="ts">
import { NModal, NButton, NQrCode } from 'naive-ui'

defineProps<{
  qrcode: string
}>()
const model = defineModel<boolean>()
</script>

<style scoped></style>
