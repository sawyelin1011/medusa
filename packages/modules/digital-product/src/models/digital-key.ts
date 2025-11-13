import { model } from "@medusajs/framework/utils"
import DigitalProduct from "./digital-product"

const DigitalKey = model
  .define("DigitalKey", {
    id: model.id({ prefix: "dk" }).primaryKey(),
    digital_product_id: model.text(),
    key_value: model.text(),
    key_type: model.enum(["license_key", "account_credentials", "download_link", "activation_code"]),
    status: model.enum(["available", "assigned", "used", "expired", "revoked"]).default("available"),
    order_id: model.text().nullable(),
    order_item_id: model.text().nullable(),
    customer_id: model.text().nullable(),
    assigned_at: model.date().nullable(),
    used_at: model.date().nullable(),
    expires_at: model.date().nullable(),
    metadata: model.json().nullable(),
    digital_product: model.belongsTo(() => DigitalProduct, {
      mappedBy: "keys",
    }),
  })
  .indexes([
    {
      name: "IDX_digital_key_digital_product_id",
      on: ["digital_product_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_digital_key_status",
      on: ["status"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_digital_key_order_id",
      on: ["order_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_digital_key_customer_id",
      on: ["customer_id"],
      unique: false,
      where: "deleted_at IS NULL",
    },
  ])

export default DigitalKey