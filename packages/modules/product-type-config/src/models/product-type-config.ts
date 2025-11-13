import { model } from "@medusajs/framework/utils"

const ProductTypeConfig = model
  .define("ProductTypeConfig", {
    id: model.id({ prefix: "ptc" }).primaryKey(),
    name: model.text().searchable(),
    handle: model.text(),
    description: model.text().nullable(),
    schema_definition: model.json(),
    ui_components: model.json(),
    validation_rules: model.json(),
    is_active: model.boolean().default(true),
    metadata: model.json().nullable(),
  })
  .indexes([
    {
      name: "IDX_product_type_config_handle_unique",
      on: ["handle"],
      unique: true,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_product_type_config_is_active",
      on: ["is_active"],
      unique: false,
      where: "deleted_at IS NULL",
    },
  ])

export default ProductTypeConfig