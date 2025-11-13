import { model } from "@medusajs/framework/utils"
import WalletTransaction from "./wallet-transaction"

const Wallet = model
  .define("Wallet", {
    id: model.id({ prefix: "wal" }).primaryKey(),
    customer_id: model.text(),
    balance: model.number().default(0),
    currency_code: model.text().default("USD"),
    is_active: model.boolean().default(true),
    metadata: model.json().nullable(),
    transactions: model.hasMany(() => WalletTransaction, {
      mappedBy: "wallet",
    }),
  })
  .indexes([
    {
      name: "IDX_wallet_customer_id_unique",
      on: ["customer_id"],
      unique: true,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_wallet_currency_code",
      on: ["currency_code"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_wallet_is_active",
      on: ["is_active"],
      unique: false,
      where: "deleted_at IS NULL",
    },
  ])

export default Wallet