<template>
  <div class="mx-auto flex max-w-7xl flex-col md:flex-row">
    <nav
      class="flex gap-1 overflow-x-auto border-b border-slate-200 px-4 py-2 md:w-48 md:shrink-0 md:flex-col md:border-0 md:py-10"
    >
      <NuxtLink
        v-for="item in items"
        :key="item.href"
        :to="item.href"
        class="flex items-center gap-2 rounded-md px-3 py-2 font-medium text-slate-600 hover:bg-slate-200/60"
        active-class="!text-greeny"
      >
        <Icon class="h-5 w-5" :name="item.icon" />{{ item.label }}
      </NuxtLink>
    </nav>
    <div class="min-w-0 flex-1 px-4 py-8 md:py-10"><slot /></div>
  </div>
</template>

<script setup lang="ts">
const items = [
  { href: '/clients', label: 'Clients', icon: 'mdi:shield-account' },
  { href: '/subnets', label: 'Subnets', icon: 'mdi:lan' },
  { href: '/users', label: 'Users', icon: 'mdi:account' },
]
</script>
