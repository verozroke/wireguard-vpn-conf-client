<template>
  <div class="flex flex-wrap gap-3">
    <NButton
      type="primary"
      size="large"
      :loading="loading === 'admin'"
      @click="enter('admin')"
      >Open the demo as admin</NButton
    >
    <NButton
      size="large"
      :loading="loading === 'aigerim'"
      @click="enter('aigerim')"
      >As an employee</NButton
    >
  </div>
</template>

<script setup lang="ts">
import { NButton } from 'naive-ui'
import { authService } from '~/core/services/auth.service'

const router = useRouter()
const loading = ref('')

const enter = async (login: string) => {
  loading.value = login
  await authService.login({ login, password: 'demo-demo', email: '' })
  router.push(login === 'admin' ? '/clients' : '/user-dashboard')
}
</script>
