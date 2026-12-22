import axios from 'axios'

export default defineNuxtPlugin(async () => {
  if (!useRuntimeConfig().public.demo) return
  const { demoAdapter } = await import('~/demo/adapter')
  axios.defaults.adapter = demoAdapter
})
