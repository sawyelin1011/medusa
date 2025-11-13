import { Module } from "@medusajs/framework/utils"
import { ProductTypeConfigModuleService } from "@services"

export default Module("productTypeConfig", {
  service: ProductTypeConfigModuleService,
})