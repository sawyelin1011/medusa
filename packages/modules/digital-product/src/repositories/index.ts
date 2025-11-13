import { DAL } from "@medusajs/framework/types"
import { DigitalProduct, DigitalKey } from "@models"

export interface IDigitalProductRepository
  extends DAL.RepositoryService<DigitalProduct> {
  find(
    findOptions: DAL.FindOptions<DigitalProduct>,
    context?: DAL.Context
  ): Promise<DigitalProduct[]>
  
  findAndCount(
    findOptions: DAL.FindOptions<DigitalProduct>,
    context?: DAL.Context
  ): Promise<[DigitalProduct[], number]>
  
  findOne(
    findOptions: DAL.FindOptions<DigitalProduct>,
    context?: DAL.Context
  ): Promise<DigitalProduct | null>
  
  create(
    data: any[],
    context?: DAL.Context
  ): Promise<DigitalProduct[]>
  
  update(
    data: any[],
    context?: DAL.Context
  ): Promise<DigitalProduct[]>
  
  delete(
    ids: string[],
    context?: DAL.Context
  ): Promise<void>
}

export interface IDigitalKeyRepository
  extends DAL.RepositoryService<DigitalKey> {
  find(
    findOptions: DAL.FindOptions<DigitalKey>,
    context?: DAL.Context
  ): Promise<DigitalKey[]>
  
  findAndCount(
    findOptions: DAL.FindOptions<DigitalKey>,
    context?: DAL.Context
  ): Promise<[DigitalKey[], number]>
  
  findOne(
    findOptions: DAL.FindOptions<DigitalKey>,
    context?: DAL.Context
  ): Promise<DigitalKey | null>
  
  create(
    data: any[],
    context?: DAL.Context
  ): Promise<DigitalKey[]>
  
  update(
    data: any[],
    context?: DAL.Context
  ): Promise<DigitalKey[]>
  
  delete(
    ids: string[],
    context?: DAL.Context
  ): Promise<void>
  
  findAvailableKeys(
    digitalProductId: string,
    limit?: number,
    context?: DAL.Context
  ): Promise<DigitalKey[]>
}