import { Module } from "@medusajs/framework/utils"
import { WalletModuleService } from "@services"

export default Module("wallet", {
  service: WalletModuleService,
})