import { DAL } from "@medusajs/framework/types"
import { ProductTypeConfig } from "@models"

export interface IProductTypeConfigRepository
  extends DAL.RepositoryService<ProductTypeConfig> {
  find(
    findOptions: DAL.FindOptions<ProductTypeConfig>,
    context?: DAL.Context
  ): Promise<ProductTypeConfig[]>
  
  findAndCount(
    findOptions: DAL.FindOptions<ProductTypeConfig>,
    context?: DAL.Context
  ): Promise<[ProductTypeConfig[], number]>
  
  findOne(
    findOptions: DAL.FindOptions<ProductTypeConfig>,
    context?: DAL.Context
  ): Promise<ProductTypeConfig | null>
  
  create(
    data: any[],
    context?: DAL.Context
  ): Promise<ProductTypeConfig[]>
  
  update(
    data: any[],
    context?: DAL.Context
  ): Promise<ProductTypeConfig[]>
  
  delete(
    ids: string[],
    context?: DAL.Context
  ): Promise<void>
}