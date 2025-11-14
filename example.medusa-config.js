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
      options: {
        // Existing product module configuration
      },
    },
    {
      resolve: "./modules/product-type-config",
      options: {
        // Product type configuration options
        enableDynamicSchemas: true,
        defaultFieldTypes: ["text", "number", "boolean", "select", "date"],
      },
    },
    {
      resolve: "./modules/digital-product",
      options: {
        // Digital product module options
        enableAutoAssignment: true,
        keyExpirationDays: 365,
        supportedKeyTypes: ["license_key", "activation_code", "account_credentials", "download_link"],
      },
    },
    {
      resolve: "./modules/wallet",
      options: {
        // Wallet module options
        defaultCurrency: "USD",
        enableNegativeBalance: false,
        transactionLogging: true,
      },
    },
  ],
  links: [
    {
      resolve: "./modules/link-modules",
      options: {
        // Module links configuration
        enableProductTypeConfigLink: true,
        enableDigitalProductLink: true,
        enableWalletLink: true,
      },
    },
  ],
  workflows: [
    {
      resolve: "./modules/digital-product/src/workflows",
      options: {
        // Digital fulfillment workflow options
        enableAutoFulfillment: true,
        fulfillmentDelay: 0, // Immediate fulfillment
      },
    },
    {
      resolve: "./modules/wallet/src/workflows",
      options: {
        // Wallet workflow options
        enableHybridPayments: true,
        requireWalletOnCheckout: false,
      },
    },
  ],
})