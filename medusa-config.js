import { defineConfig } from "@medusajs/medusa"

export default defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
    },
  },
  modules: [
    {
      resolve: "@medusajs/product",
      options: {},
    },
    {
      resolve: "./packages/modules/product-type-config",
      options: {
        enableDynamicSchemas: true,
        defaultFieldTypes: ["text", "number", "boolean", "select", "date"],
      },
    },
    {
      resolve: "./packages/modules/digital-product",
      options: {
        enableAutoAssignment: true,
        keyExpirationDays: 365,
        supportedKeyTypes: ["license_key", "activation_code", "account_credentials", "download_link"],
      },
    },
    {
      resolve: "./packages/modules/wallet",
      options: {
        defaultCurrency: "USD",
        enableNegativeBalance: false,
        transactionLogging: true,
      },
    },
  ],
  links: [
    {
      resolve: "./packages/modules/link-modules",
      options: {
        enableProductTypeConfigLink: true,
        enableDigitalProductLink: true,
        enableWalletLink: true,
      },
    },
  ],
})