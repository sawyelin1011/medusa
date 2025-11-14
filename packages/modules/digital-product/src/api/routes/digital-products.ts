import { 
  MedusaRequest, 
  MedusaResponse,
  MedusaContext
} from "@medusajs/framework/http"
import { DigitalProductModuleService } from "@modules/digital-product"

export const GET = async (
  req: MedusaRequest,
  res: MedusaResponse,
  context: MedusaContext
) => {
  const digitalProductService: DigitalProductModuleService = 
    context.resolve("digitalProduct")

  const { filters = {}, config = {} } = req.validatedQuery || {}

  const digitalProducts = await digitalProductService.listDigitalProducts(
    filters,
    config,
    context
  )

  res.json({
    digital_products: digitalProducts,
  })
}

export const POST = async (
  req: MedusaRequest,
  res: MedusaResponse,
  context: MedusaContext
) => {
  const digitalProductService: DigitalProductModuleService = 
    context.resolve("digitalProduct")

  const validatedBody = req.validatedBody as any

  const digitalProducts = await digitalProductService.createDigitalProducts(
    [validatedBody],
    context
  )

  res.json({
    digital_product: digitalProducts[0],
  })
}