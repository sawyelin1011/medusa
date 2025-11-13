import { Context, DAL, ModulesSdkTypes } from "@medusajs/framework/types"
import { MedusaService, Modules } from "@medusajs/framework/utils"
import { 
  ProductTypeConfig, 
  CreateProductTypeConfigDTO, 
  UpdateProductTypeConfigDTO, 
  FilterableProductTypeConfigProps,
  ProductTypeConfigDTO 
} from "@types"
import { 
  generateHandle, 
  validateSchemaDefinition, 
  validateUIComponents 
} from "@utils"

type InjectedDependencies = {
  baseRepository: DAL.RepositoryService
  productTypeConfigRepository: any
}

export default class ProductTypeConfigModuleService extends MedusaService({
  ProductTypeConfig,
}) {
  constructor({ baseRepository, productTypeConfigRepository }: InjectedDependencies) {
    super(...arguments)
  }

  async createProductTypeConfigs(
    data: CreateProductTypeConfigDTO[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<ProductTypeConfigDTO[]> {
    const productTypeConfigs = []

    for (const configData of data) {
      // Generate handle if not provided
      if (!configData.handle) {
        configData.handle = generateHandle(configData.name)
      }

      // Validate schema definition
      if (!validateSchemaDefinition(configData.schema_definition)) {
        throw new Error("Invalid schema definition")
      }

      // Validate UI components
      if (!validateUIComponents(configData.ui_components)) {
        throw new Error("Invalid UI components configuration")
      }

      const productTypeConfig = await this.productTypeConfigRepository_.create(configData, sharedContext)
      productTypeConfigs.push(productTypeConfig)
    }

    return productTypeConfigs
  }

  async updateProductTypeConfigs(
    id: string,
    data: UpdateProductTypeConfigDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<ProductTypeConfigDTO> {
    // Validate schema definition if provided
    if (data.schema_definition && !validateSchemaDefinition(data.schema_definition)) {
      throw new Error("Invalid schema definition")
    }

    // Validate UI components if provided
    if (data.ui_components && !validateUIComponents(data.ui_components)) {
      throw new Error("Invalid UI components configuration")
    }

    const [productTypeConfig] = await this.productTypeConfigRepository_.update([
      { id, ...data }
    ], sharedContext)

    return productTypeConfig
  }

  async listProductTypeConfigs(
    filters: FilterableProductTypeConfigProps = {},
    config: ModulesSdkTypes.ModuleServiceFindOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<ProductTypeConfigDTO[]> {
    const productTypeConfigs = await this.productTypeConfigRepository_.find(
      {
        where: filters,
        ...config,
      },
      sharedContext
    )

    return productTypeConfigs
  }

  async listAndCountProductTypeConfigs(
    filters: FilterableProductTypeConfigProps = {},
    config: ModulesSdkTypes.ModuleServiceFindOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<[ProductTypeConfigDTO[], number]> {
    const [productTypeConfigs, count] = await this.productTypeConfigRepository_.findAndCount(
      {
        where: filters,
        ...config,
      },
      sharedContext
    )

    return [productTypeConfigs, count]
  }

  async retrieveProductTypeConfig(
    id: string,
    config: ModulesSdkTypes.ModuleServiceRetrieveOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<ProductTypeConfigDTO> {
    const productTypeConfig = await this.productTypeConfigRepository_.findOne(
      {
        where: { id },
        ...config,
      },
      sharedContext
    )

    if (!productTypeConfig) {
      throw new Error(`ProductTypeConfig with id: ${id} was not found`)
    }

    return productTypeConfig
  }

  async deleteProductTypeConfigs(
    ids: string[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<void> {
    await this.productTypeConfigRepository_.delete(ids, sharedContext)
  }

  async getActiveProductTypeConfigs(
    @MedusaContext() sharedContext: Context = {}
  ): Promise<ProductTypeConfigDTO[]> {
    return this.listProductTypeConfigs(
      { is_active: true },
      {},
      sharedContext
    )
  }
}