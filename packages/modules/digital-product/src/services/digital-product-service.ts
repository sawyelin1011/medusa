import { Context, DAL, ModulesSdkTypes } from "@medusajs/framework/types"
import { MedusaService, Modules, EmitEvents } from "@medusajs/framework/utils"
import { 
  DigitalProduct, 
  DigitalKey,
  CreateDigitalProductDTO, 
  UpdateDigitalProductDTO,
  CreateDigitalKeyDTO,
  UpdateDigitalKeyDTO,
  FilterableDigitalProductProps,
  FilterableDigitalKeyProps,
  DigitalProductDTO,
  DigitalKeyDTO,
  KeyAssignmentDTO
} from "@types"
import { 
  validateKeyFormat,
  canAssignKey,
  isKeyExpired
} from "@utils"

type InjectedDependencies = {
  baseRepository: DAL.RepositoryService
  digitalProductRepository: any
  digitalKeyRepository: any
  eventBusModuleService: any
}

export default class DigitalProductModuleService extends MedusaService({
  DigitalProduct,
  DigitalKey,
}) {
  protected readonly eventBusModuleService_: any

  constructor({ 
    baseRepository, 
    digitalProductRepository, 
    digitalKeyRepository,
    eventBusModuleService 
  }: InjectedDependencies) {
    super(...arguments)
    this.eventBusModuleService_ = eventBusModuleService
  }

  async createDigitalProducts(
    data: CreateDigitalProductDTO[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalProductDTO[]> {
    const digitalProducts = []

    for (const productData of data) {
      const digitalProduct = await this.digitalProductRepository_.create(productData, sharedContext)
      digitalProducts.push(digitalProduct)
    }

    return digitalProducts
  }

  async updateDigitalProduct(
    id: string,
    data: UpdateDigitalProductDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalProductDTO> {
    const [digitalProduct] = await this.digitalProductRepository_.update([
      { id, ...data }
    ], sharedContext)

    return digitalProduct
  }

  async createDigitalKeys(
    data: CreateDigitalKeyDTO[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalKeyDTO[]> {
    const digitalKeys = []

    for (const keyData of data) {
      // Validate key format
      if (!validateKeyFormat(keyData.key_value, keyData.key_type)) {
        throw new Error(`Invalid key format for type: ${keyData.key_type}`)
      }

      const digitalKey = await this.digitalKeyRepository_.create(keyData, sharedContext)
      digitalKeys.push(digitalKey)
    }

    return digitalKeys
  }

  async assignKeyToOrder(
    digitalProductId: string,
    orderId: string,
    orderItemId: string,
    customerId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalKeyDTO> {
    // Find available key
    const availableKeys = await this.digitalKeyRepository_.findAvailableKeys(
      digitalProductId,
      1,
      sharedContext
    )

    if (!availableKeys || availableKeys.length === 0) {
      throw new Error(`No available keys found for digital product: ${digitalProductId}`)
    }

    const key = availableKeys[0]

    // Check if key can be assigned
    if (!canAssignKey(key, orderId, customerId)) {
      throw new Error(`Key cannot be assigned: ${key.id}`)
    }

    // Update key status
    const [updatedKey] = await this.digitalKeyRepository_.update([{
      id: key.id,
      status: 'assigned',
      order_id: orderId,
      order_item_id: orderItemId,
      customer_id: customerId,
      assigned_at: new Date(),
    }], sharedContext)

    // Emit event
    await this.eventBusModuleService_.emit([
      {
        eventName: "digital-product.key-assigned",
        data: {
          digitalProductId,
          keyId: updatedKey.id,
          orderId,
          orderItemId,
          customerId,
          assignedAt: updatedKey.assigned_at,
        },
      },
    ], sharedContext)

    return updatedKey
  }

  async markKeyAsUsed(
    keyId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalKeyDTO> {
    const [updatedKey] = await this.digitalKeyRepository_.update([{
      id: keyId,
      status: 'used',
      used_at: new Date(),
    }], sharedContext)

    // Emit event
    await this.eventBusModuleService_.emit([
      {
        eventName: "digital-product.key-used",
        data: {
          keyId,
          usedAt: updatedKey.used_at,
        },
      },
    ], sharedContext)

    return updatedKey
  }

  async revealKeyToCustomer(
    keyId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalKeyDTO> {
    const key = await this.digitalKeyRepository_.findOne({
      where: { id: keyId },
    }, sharedContext)

    if (!key) {
      throw new Error(`Digital key not found: ${keyId}`)
    }

    if (key.status !== 'assigned') {
      throw new Error(`Key cannot be revealed. Current status: ${key.status}`)
    }

    if (isKeyExpired(key.expires_at)) {
      throw new Error(`Key has expired: ${keyId}`)
    }

    // Emit event for key reveal
    await this.eventBusModuleService_.emit([
      {
        eventName: "digital-product.key-revealed",
        data: {
          keyId,
          digitalProductId: key.digital_product_id,
          orderId: key.order_id,
          customerId: key.customer_id,
          revealedAt: new Date(),
        },
      },
    ], sharedContext)

    return key
  }

  async getAvailableKeysCount(
    digitalProductId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<number> {
    const keys = await this.digitalKeyRepository_.find({
      where: {
        digital_product_id: digitalProductId,
        status: 'available',
      },
    }, sharedContext)

    return keys.length
  }

  async bulkUploadKeys(
    digitalProductId: string,
    keys: Array<{
      key_value: string
      key_type: 'license_key' | 'account_credentials' | 'download_link' | 'activation_code'
      expires_at?: Date | null
      metadata?: Record<string, any> | null
    }>,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalKeyDTO[]> {
    const keyData = keys.map(key => ({
      digital_product_id: digitalProductId,
      ...key,
    }))

    return this.createDigitalKeys(keyData, sharedContext)
  }

  async listDigitalProducts(
    filters: FilterableDigitalProductProps = {},
    config: ModulesSdkTypes.ModuleServiceFindOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalProductDTO[]> {
    const digitalProducts = await this.digitalProductRepository_.find(
      {
        where: filters,
        ...config,
      },
      sharedContext
    )

    return digitalProducts
  }

  async listDigitalKeys(
    filters: FilterableDigitalKeyProps = {},
    config: ModulesSdkTypes.ModuleServiceFindOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalKeyDTO[]> {
    const digitalKeys = await this.digitalKeyRepository_.find(
      {
        where: filters,
        ...config,
      },
      sharedContext
    )

    return digitalKeys
  }

  async retrieveDigitalProduct(
    id: string,
    config: ModulesSdkTypes.ModuleServiceRetrieveOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalProductDTO> {
    const digitalProduct = await this.digitalProductRepository_.findOne(
      {
        where: { id },
        ...config,
      },
      sharedContext
    )

    if (!digitalProduct) {
      throw new Error(`DigitalProduct with id: ${id} was not found`)
    }

    return digitalProduct
  }

  async retrieveDigitalKey(
    id: string,
    config: ModulesSdkTypes.ModuleServiceRetrieveOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<DigitalKeyDTO> {
    const digitalKey = await this.digitalKeyRepository_.findOne(
      {
        where: { id },
        ...config,
      },
      sharedContext
    )

    if (!digitalKey) {
      throw new Error(`DigitalKey with id: ${id} was not found`)
    }

    return digitalKey
  }

  async deleteDigitalProducts(
    ids: string[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<void> {
    await this.digitalProductRepository_.delete(ids, sharedContext)
  }

  async deleteDigitalKeys(
    ids: string[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<void> {
    await this.digitalKeyRepository_.delete(ids, sharedContext)
  }
}