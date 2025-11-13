import { DAL } from "@medusajs/framework/types"
import { Wallet, WalletTransaction } from "@models"

export interface IWalletRepository
  extends DAL.RepositoryService<Wallet> {
  find(
    findOptions: DAL.FindOptions<Wallet>,
    context?: DAL.Context
  ): Promise<Wallet[]>
  
  findAndCount(
    findOptions: DAL.FindOptions<Wallet>,
    context?: DAL.Context
  ): Promise<[Wallet[], number]>
  
  findOne(
    findOptions: DAL.FindOptions<Wallet>,
    context?: DAL.Context
  ): Promise<Wallet | null>
  
  create(
    data: any[],
    context?: DAL.Context
  ): Promise<Wallet[]>
  
  update(
    data: any[],
    context?: DAL.Context
  ): Promise<Wallet[]>
  
  delete(
    ids: string[],
    context?: DAL.Context
  ): Promise<void>
  
  findByCustomerId(
    customerId: string,
    context?: DAL.Context
  ): Promise<Wallet | null>
}

export interface IWalletTransactionRepository
  extends DAL.RepositoryService<WalletTransaction> {
  find(
    findOptions: DAL.FindOptions<WalletTransaction>,
    context?: DAL.Context
  ): Promise<WalletTransaction[]>
  
  findAndCount(
    findOptions: DAL.FindOptions<WalletTransaction>,
    context?: DAL.Context
  ): Promise<[WalletTransaction[], number]>
  
  findOne(
    findOptions: DAL.FindOptions<WalletTransaction>,
    context?: DAL.Context
  ): Promise<WalletTransaction | null>
  
  create(
    data: any[],
    context?: DAL.Context
  ): Promise<WalletTransaction[]>
  
  update(
    data: any[],
    context?: DAL.Context
  ): Promise<WalletTransaction[]>
  
  delete(
    ids: string[],
    context?: DAL.Context
  ): Promise<void>
  
  findByWalletId(
    walletId: string,
    limit?: number,
    offset?: number,
    context?: DAL.Context
  ): Promise<WalletTransaction[]>
}