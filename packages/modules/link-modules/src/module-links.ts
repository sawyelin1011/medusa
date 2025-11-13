import { Module, Modules } from "@medusajs/framework/utils"

export default Module(Modules.LINKS, {
  links: [
    {
      service: "productTypeConfig",
      relationship: {
        serviceName: Modules.PRODUCT,
        primaryKey: "id",
        foreignKey: "type_id",
        alias: "product_type_config",
      },
    },
    {
      service: "digitalProduct",
      relationship: {
        serviceName: Modules.PRODUCT,
        primaryKey: "id",
        foreignKey: "product_id",
        alias: "digital_product",
      },
    },
    {
      service: "digitalProduct",
      relationship: {
        serviceName: Modules.PRODUCT,
        primaryKey: "variants.id",
        foreignKey: "product_variant_id",
        alias: "digital_product_variant",
      },
    },
    {
      service: "wallet",
      relationship: {
        serviceName: Modules.CUSTOMER,
        primaryKey: "id",
        foreignKey: "customer_id",
        alias: "customer_wallet",
      },
    },
  ],
})