<template>
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-3xl font-bold text-slate-800">{{ title }}</h1>
      <p class="mt-1 text-slate-600">{{ text }}</p>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; text: string }>()
</script>
