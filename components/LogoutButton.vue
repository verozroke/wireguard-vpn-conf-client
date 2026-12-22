<template>
  <n-button size="small" @click="logout">Log out</n-button>
</template>

<script setup lang="ts">
import { NButton } from 'naive-ui'
import { useUserStore } from '~/core/stores/UserStore'

const userStore = useUserStore()

const logout = () => userStore.logout()
</script>
