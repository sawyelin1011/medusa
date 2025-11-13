import { defineConfig } from "@medusajs/framework/utils"

export default defineConfig({
  host: process.env.DATABASE_DB_HOST ?? "localhost",
  port: Number(process.env.DATABASE_DB_PORT) ?? 5432,
  user: process.env.DATABASE_DB_USERNAME ?? "postgres",
  password: process.env.DATABASE_DB_PASSWORD ?? "",
  database: process.env.DATABASE_DB_NAME ?? "medusa-product-type-config",
  schema: "public",
  client: "pg",
  entities: ["./dist/models/*.js"],
  migrations: ["./dist/migrations/*.js"],
  extensions: [],
  debug: process.env.NODE_ENV !== "production",
})