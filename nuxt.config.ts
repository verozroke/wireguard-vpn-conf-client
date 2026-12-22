const isDemo = process.env.NUXT_PUBLIC_DEMO === 'true'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },
  ssr: false,
  pages: true,
  modules: [
    '@pinia/nuxt',
    'nuxtjs-naive-ui',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/tailwindcss',
    '@nuxt/eslint',
    '@nuxt/image',
  ],
  app: {
    head: {
      title: 'VPN Configuration Platform',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'WireGuard subnets, clients and users in one panel',
        },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      // Sample data instead of the API, see demo/README.md
      demo: isDemo,
      API_URL: process.env.API_URL || (isDemo ? '/demo-api' : undefined),
    },
  },
  devServer: {
    host: '127.0.0.1',
  },
})
