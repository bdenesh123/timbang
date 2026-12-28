export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",

  devtools: {
    enabled: true,
  },

  devServer: {
    port: 3000,
  },

  runtimeConfig: {
    public: {
      apiBase: "http://localhost:4000",
    },
  },
});
