import { 
  MedusaRequest, 
  MedusaResponse,
  MedusaContext
} from "@medusajs/framework/http"
import { ProductTypeConfigModuleService } from "@modules/product-type-config"

export const GET = async (
  req: MedusaRequest,
  res: MedusaResponse,
  context: MedusaContext
) => {
  const productTypeConfigService: ProductTypeConfigModuleService = 
    context.resolve("productTypeConfig")

  const { filters = {}, config = {} } = req.validatedQuery || {}

  const productTypeConfigs = await productTypeConfigService.listProductTypeConfigs(
    filters,
    config,
    context
  )

  res.json({
    product_type_configs: productTypeConfigs,
  })
}

export const POST = async (
  req: MedusaRequest,
  res: MedusaResponse,
  context: MedusaContext
) => {
  const productTypeConfigService: ProductTypeConfigModuleService = 
    context.resolve("productTypeConfig")

  const validatedBody = req.validatedBody as any

  const productTypeConfigs = await productTypeConfigService.createProductTypeConfigs(
    [validatedBody],
    context
  )

  res.json({
    product_type_config: productTypeConfigs[0],
  })
}