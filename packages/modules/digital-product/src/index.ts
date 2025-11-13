import { Module } from "@medusajs/framework/utils"
import { DigitalProductModuleService } from "@services"

export default Module("digitalProduct", {
  service: DigitalProductModuleService,
})