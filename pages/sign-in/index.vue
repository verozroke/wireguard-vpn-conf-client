<template>
  <div class="mx-auto flex w-full max-w-md flex-col px-4 py-12">
    <div class="-ml-3 flex pb-4">
      <NuxtLink href="/">
        <NButton quaternary>
          Back
          <template #icon>
            <Icon name="mdi:chevron-left" />
          </template>
        </NButton>
      </NuxtLink>
    </div>
    <div class="flex flex-col gap-5">
      <h1 class="text-3xl font-bold text-slate-800">Sign in</h1>
      <div
        v-if="isDemo"
        class="rounded-xl border border-slate-200 bg-white p-5"
      >
        <p class="mb-3 text-slate-600">
          This is a demo. No login or password needed.
        </p>
        <DemoSignIn />
      </div>
      <NForm
        ref="formRef"
        :label-width="80"
        :model="formValue"
        :rules="rules"
        :size="size"
      >
        <NFormItem
          label="Login"
          path="login"
        >
          <NInput
            v-model:value="formValue.login"
            clearable
            placeholder="Input your login"
          />
        </NFormItem>
        <NFormItem
          label="Password"
          path="password"
        >
          <NInput
            v-model:value="formValue.password"
            type="password"
            maxlength="32"
            show-count
            clearable
            placeholder="Input your password"
          />
        </NFormItem>
        <NFormItem>
          <NButton
            type="primary"
            icon-placement="right"
            @click="signIn"
          >
            Sign In
            <template #icon>
              <Icon name="mdi:login" />
            </template>
          </NButton>
        </NFormItem>
      </NForm>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FormInst } from 'naive-ui'
import { NButton, NForm, NFormItem, NInput, useMessage } from 'naive-ui'
import { ref } from 'vue'

import { useUserStore } from '~/core/stores/UserStore'
import { tokenStorage } from '~/core/token'
const toast = useMessage()
const router = useRouter()
const formRef = ref<FormInst | null>(null)
const size = ref<'small' | 'medium' | 'large'>('medium')
const formValue = ref({
  login: '',
  password: '',
})

const userStore = useUserStore()
const isDemo = useRuntimeConfig().public.demo

const rules = {
  login: {
    required: true,
    message: 'Please input your login',
    trigger: 'blur',
  },
  password: {
    required: true,
    message: 'Please input your password',
    trigger: ['input', 'blur'],
  },
}
const signIn = (e: MouseEvent) => {
  e.preventDefault()

  formRef.value?.validate(async (err) => {
    if (!err) {
      await SigInRequest()
      return
    }
  })
}

const SigInRequest = async () => {
  try {
    userStore.authLogin = formValue.value.login
    userStore.authPassword = formValue.value.password

    router.push('/verify')
  } catch {
    // console.error(err)
    toast.error('Login was unsuccessfull')
  }
}

onMounted(async () => {
  if (userStore.isAuthenticated || tokenStorage.get()) {
    try {
      await userStore.getUser()
      router.push('/subnets')
      return
    } catch {
      return
    }
  }
})
</script>

