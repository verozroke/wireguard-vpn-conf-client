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
      <h1 class="text-3xl font-bold text-slate-700">Check your email</h1>
      <h3 class="text-base font-medium text-slate-500">
        Enter your email and we will send a six-digit code to it.
      </h3>
      <NForm
        ref="formRef"
        :label-width="80"
        :model="formValue"
        :rules="rules"
        :size="size"
      >
        <NFormItem
          label="Email"
          path="email"
        >
          <NInput
            v-model:value="formValue.email"
            :disabled="isCodeSent"
            clearable
            placeholder="Input your email"
          />
        </NFormItem>
        <button
          v-if="isCodeSent"
          type="button"
          class="mb-4 text-sm font-medium text-greeny"
          @click="sendCode"
        >Send the code again</button>
        <v-otp-input
          v-if="isCodeSent"
          ref="otpInput"
          v-model:value="code"
          input-classes="otp-input"
          input-type="number"
          :num-inputs="6"
          :should-focus-order="true"
        />
        <NFormItem>
          <NButton
            v-if="!isCodeSent"
            type="primary"
            icon-placement="right"
            @click="sendCode"
          >
            Send Code
            <template #icon>
              <Icon name="mdi:login" />
            </template>
          </NButton>

          <NButton
            v-if="isCodeSent"
            type="primary"
            icon-placement="right"
            @click="verifyCode"
          >
            Submit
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
import { authService, type SendCodeBody, type LoginBody, type VerifyCodeBody } from '~/core/services/auth.service'
import { useUserStore } from '~/core/stores/UserStore'
import { tokenStorage } from '~/core/token'
import VOtpInput from "vue3-otp-input";
const toast = useMessage()
const router = useRouter()
const formRef = ref<FormInst | null>(null)
const size = ref<'small' | 'medium' | 'large'>('medium')
const formValue = ref({
  email: '',
})

const userStore = useUserStore()
const otpInput = ref<InstanceType<typeof VOtpInput> | null>(null);
const code = ref('')
const isCodeSent = ref(false)

const rules = {
  email: {
    required: true,
    message: 'Please input your email',
    trigger: 'blur',
  },
}
const sendCode = (e: MouseEvent) => {
  e.preventDefault()

  formRef.value?.validate(async (err) => {
    if (!err) {
      await sendCodeRequest()
      return
    }
  })
}

const sendCodeRequest = async () => {
  try {
    const body: SendCodeBody = {
      email: formValue.value.email,
    }

    const message = await authService.sendCode(body)
    isCodeSent.value = true
    toast.success(message)
  } catch {
    // console.error(err)
    toast.error('Could not send the code')
  }
}

const verifyCode = async () => {
  try {
    const body: VerifyCodeBody = {
      email: formValue.value.email,
      code: code.value,
    }
    const message = await authService.verifyCode(body)
    toast.success(message)

    const loginBody: LoginBody = {
      login: userStore.authLogin,
      password: userStore.authPassword,
      email: formValue.value.email
    }
    const loginMessage = await authService.login(loginBody)
    userStore.isAuthenticated = true
    toast.success(loginMessage)
    router.push('/subnets')


  } catch {
    toast.error('Wrong code, login or password')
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

  if (!userStore.authLogin || !userStore.authPassword) {
    router.push('/sign-in')
    return
  }
})
</script>

<style>
.otp-input {
  width: 40px;
  height: 40px;
  padding: 5px;
  margin: 0 8px 0 0;
  font-size: 20px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.3);
  text-align: center;
}
</style>
