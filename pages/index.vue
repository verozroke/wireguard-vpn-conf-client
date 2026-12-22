<template>
  <main class="mx-auto max-w-5xl px-4 py-14 md:py-24">
    <div class="grid items-center gap-12 lg:grid-cols-[1fr_360px]">
      <div>
        <h1
          class="max-w-lg text-4xl font-bold leading-tight text-slate-800 md:text-5xl md:leading-[1.1]"
        >
          WireGuard for the whole office, without config files by hand
        </h1>
        <p class="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
          The admin sets up subnets, adds a device and gives it to an employee.
          The employee scans a QR code and is connected.
        </p>
        <div class="mt-8">
          <DemoSignIn v-if="isDemo" />
          <NuxtLink v-else href="/sign-in">
            <NButton type="primary" size="large">Sign in</NButton>
          </NuxtLink>
        </div>
        <p v-if="isDemo" class="mt-4 text-slate-500">
          Sample data, no registration. Keys and servers inside are not real.
        </p>
      </div>
      <figure class="rounded-xl border border-slate-200 bg-white p-6">
        <div class="flex justify-center">
          <NQrCode
            :value="sample"
            :size="200"
            :padding="0"
            error-correction-level="L"
          />
        </div>
        <pre
          class="mt-6 overflow-x-auto border-t border-slate-200 pt-5 !font-mono text-[13px] leading-relaxed text-slate-600"
          >{{ sample }}</pre
        >
        <figcaption class="sr-only">Example of a client configuration</figcaption>
      </figure>
    </div>
  </main>
</template>

<script setup lang="ts">
import { NButton, NQrCode } from 'naive-ui'

const isDemo = useRuntimeConfig().public.demo

const sample = `[Interface]
Address = 10.8.1.10/32

[Peer]
Endpoint = vpn.demo.invalid:51820
AllowedIPs = 0.0.0.0/0`
</script>
