import { model } from "@medusajs/framework/utils"
import DigitalKey from "./digital-key"

const DigitalProduct = model
  .define("DigitalProduct", {
    id: model.id({ prefix: "dp" }).primaryKey(),
    product_id: model.text(),
    product_variant_id: model.text(),
    type: model.enum(["steam_key", "offline_account", "pre_order", "dlc", "subscription", "bundle"]),
    fulfillment_type: model.enum(["instant", "manual"]).default("instant"),
    delivery_instructions: model.text().nullable(),
    activation_instructions: model.text().nullable(),
    auto_assign: model.boolean().default(true),
    is_active: model.boolean().default(true),
    metadata: model.json().nullable(),
    keys: model.hasMany(() => DigitalKey, {
      mappedBy: "digital_product",
    }),
  })
  .indexes([
    {
      name: "IDX_digital_product_product_id",
      on: ["product_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_digital_product_product_variant_id",
      on: ["product_variant_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_digital_product_type",
      on: ["type"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_digital_product_is_active",
      on: ["is_active"],
      unique: false,
      where: "deleted_at IS NULL",
    },
  ])

export default DigitalProduct