import { 
  MedusaRequest, 
  MedusaResponse,
  MedusaContext
} from "@medusajs/framework/http"
import { WalletModuleService } from "@modules/wallet"

export const GET = async (
  req: MedusaRequest,
  res: MedusaResponse,
  context: MedusaContext
) => {
  const walletService: WalletModuleService = 
    context.resolve("wallet")

  const { filters = {}, config = {} } = req.validatedQuery || {}

  const wallets = await walletService.listWallets(
    filters,
    config,
    context
  )

  res.json({
    wallets,
  })
}

export const POST = async (
  req: MedusaRequest,
  res: MedusaResponse,
  context: MedusaContext
) => {
  const walletService: WalletModuleService = 
    context.resolve("wallet")

  const validatedBody = req.validatedBody as any

  const wallets = await walletService.createWallets(
    [validatedBody],
    context
  )

  res.json({
    wallet: wallets[0],
  })
}