import { model } from "@medusajs/framework/utils"
import Wallet from "./wallet"

const WalletTransaction = model
  .define("WalletTransaction", {
    id: model.id({ prefix: "wt" }).primaryKey(),
    wallet_id: model.text(),
    amount: model.number(),
    type: model.enum(["credit", "debit"]),
    reason: model.enum(["top_up", "purchase", "refund", "adjustment", "bonus", "expiration"]),
    description: model.text().nullable(),
    reference_id: model.text().nullable(),
    reference_type: model.enum(["order", "payment", "manual", "system"]).nullable(),
    order_id: model.text().nullable(),
    payment_id: model.text().nullable(),
    balance_before: model.number(),
    balance_after: model.number(),
    metadata: model.json().nullable(),
    wallet: model.belongsTo(() => Wallet, {
      mappedBy: "transactions",
    }),
  })
  .indexes([
    {
      name: "IDX_wallet_transaction_wallet_id",
      on: ["wallet_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_wallet_transaction_type",
      on: ["type"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_wallet_transaction_reason",
      on: ["reason"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_wallet_transaction_order_id",
      on: ["order_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_wallet_transaction_payment_id",
      on: ["payment_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
  ])

export default WalletTransaction