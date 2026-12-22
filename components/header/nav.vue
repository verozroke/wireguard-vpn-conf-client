<template>
  <header class="border-b border-slate-200 bg-white">
    <div
      class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4"
    >
      <NuxtLink to="/" class="font-bold text-slate-800"
        >VPN Configuration Platform</NuxtLink
      >
      <div v-if="userStore.isAuthenticated" class="flex items-center gap-3">
        <span class="hidden text-slate-500 sm:inline">{{
          userStore.user?.login
        }}</span>
        <LogoutButton />
      </div>
    </div>
    <p
      v-if="isDemo && userStore.isAuthenticated"
      class="border-t border-slate-200 bg-slate-50 px-4 py-2 text-center text-sm text-slate-600"
    >
      Demo with sample data. Your changes disappear when you reload the page.
    </p>
  </header>
</template>

<script setup lang="ts">
import { useUserStore } from '~/core/stores/UserStore'

const userStore = useUserStore()
const isDemo = useRuntimeConfig().public.demo
</script>
