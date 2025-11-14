import { Context, DAL, ModulesSdkTypes } from "@medusajs/framework/types"
import { MedusaService, Modules, EmitEvents } from "@medusajs/framework/utils"
import { 
  Wallet, 
  WalletTransaction,
  CreateWalletDTO, 
  UpdateWalletDTO,
  CreateWalletTransactionDTO,
  WalletTopUpDTO,
  WalletBalanceAdjustmentDTO,
  WalletPaymentDTO,
  FilterableWalletProps,
  FilterableWalletTransactionProps,
  WalletDTO,
  WalletTransactionDTO
} from "@types"
import { 
  validateWalletTransaction,
  calculateNewBalance,
  getTransactionDescription
} from "@utils"

type InjectedDependencies = {
  baseRepository: DAL.RepositoryService
  walletRepository: any
  walletTransactionRepository: any
  eventBusModuleService: any
}

export default class WalletModuleService extends MedusaService({
  Wallet,
  WalletTransaction,
}) {
  protected readonly eventBusModuleService_: any

  constructor({ 
    baseRepository, 
    walletRepository, 
    walletTransactionRepository,
    eventBusModuleService 
  }: InjectedDependencies) {
    super(...arguments)
    this.eventBusModuleService_ = eventBusModuleService
  }

  async createWallets(
    data: CreateWalletDTO[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletDTO[]> {
    const wallets = []

    for (const walletData of data) {
      const wallet = await this.walletRepository_.create(walletData, sharedContext)
      wallets.push(wallet)
    }

    return wallets
  }

  async getOrCreateWallet(
    customerId: string,
    currencyCode: string = "USD",
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletDTO> {
    let wallet = await this.walletRepository_.findByCustomerId(customerId, sharedContext)

    if (!wallet) {
      [wallet] = await this.createWallets([{
        customer_id: customerId,
        currency_code: currencyCode,
        balance: 0,
      }], sharedContext)
    }

    return wallet
  }

  async topUpWallet(
    data: WalletTopUpDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO> {
    const wallet = await this.retrieveWallet(data.wallet_id, {}, sharedContext)
    
    const validation = validateWalletTransaction(data.amount, 'credit', wallet.balance)
    if (!validation.valid) {
      throw new Error(validation.error)
    }

    const newBalance = calculateNewBalance(wallet.balance, data.amount, 'credit')

    // Update wallet balance
    await this.walletRepository_.update([{
      id: data.wallet_id,
      balance: newBalance,
    }], sharedContext)

    // Create transaction
    const [transaction] = await this.walletTransactionRepository_.create([{
      wallet_id: data.wallet_id,
      amount: data.amount,
      type: 'credit',
      reason: 'top_up',
      description: getTransactionDescription('top_up', data.description),
      reference_id: data.payment_id,
      reference_type: data.payment_id ? 'payment' : 'manual',
      payment_id: data.payment_id,
      balance_before: wallet.balance,
      balance_after: newBalance,
      metadata: data.metadata,
    }], sharedContext)

    // Emit event
    await this.eventBusModuleService_.emit([
      {
        eventName: "wallet.top-up-completed",
        data: {
          walletId: data.wallet_id,
          amount: data.amount,
          newBalance,
          transactionId: transaction.id,
        },
      },
    ], sharedContext)

    return transaction
  }

  async createWalletTransaction(
    data: CreateWalletTransactionDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO> {
    const wallet = await this.retrieveWallet(data.wallet_id, {}, sharedContext)
    
    const validation = validateWalletTransaction(data.amount, data.type, wallet.balance)
    if (!validation.valid) {
      throw new Error(validation.error)
    }

    const newBalance = calculateNewBalance(wallet.balance, data.amount, data.type)

    // Update wallet balance
    await this.walletRepository_.update([{
      id: data.wallet_id,
      balance: newBalance,
    }], sharedContext)

    // Create transaction
    const [transaction] = await this.walletTransactionRepository_.create([{
      ...data,
      balance_before: wallet.balance,
      balance_after: newBalance,
      description: getTransactionDescription(data.reason, data.description, data.reference_type),
    }], sharedContext)

    // Emit event
    await this.eventBusModuleService_.emit([
      {
        eventName: "wallet.transaction-created",
        data: {
          walletId: data.wallet_id,
          transactionId: transaction.id,
          amount: data.amount,
          type: data.type,
          reason: data.reason,
          newBalance,
        },
      },
    ], sharedContext)

    return transaction
  }

  async adjustWalletBalance(
    data: WalletBalanceAdjustmentDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO> {
    const wallet = await this.retrieveWallet(data.wallet_id, {}, sharedContext)
    
    // For adjustments, we allow negative balances for debits (like expiration)
    let newBalance: number
    if (data.amount < 0) {
      newBalance = calculateNewBalance(wallet.balance, Math.abs(data.amount), 'debit')
    } else {
      newBalance = calculateNewBalance(wallet.balance, data.amount, 'credit')
    }

    // Update wallet balance
    await this.walletRepository_.update([{
      id: data.wallet_id,
      balance: Math.max(0, newBalance), // Don't allow negative balance
    }], sharedContext)

    // Create transaction
    const [transaction] = await this.walletTransactionRepository_.create([{
      wallet_id: data.wallet_id,
      amount: Math.abs(data.amount),
      type: data.amount < 0 ? 'debit' : 'credit',
      reason: data.reason,
      description: getTransactionDescription(data.reason, data.description),
      reference_type: 'manual',
      balance_before: wallet.balance,
      balance_after: Math.max(0, newBalance),
      metadata: data.metadata,
    }], sharedContext)

    // Emit event
    await this.eventBusModuleService_.emit([
      {
        eventName: "wallet.balance-adjusted",
        data: {
          walletId: data.wallet_id,
          adjustmentAmount: data.amount,
          reason: data.reason,
          newBalance: Math.max(0, newBalance),
          transactionId: transaction.id,
        },
      },
    ], sharedContext)

    return transaction
  }

  async processWalletPayment(
    data: WalletPaymentDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO> {
    const wallet = await this.retrieveWallet(data.wallet_id, {}, sharedContext)
    
    const validation = validateWalletTransaction(data.amount, 'debit', wallet.balance)
    if (!validation.valid) {
      throw new Error(validation.error)
    }

    const newBalance = calculateNewBalance(wallet.balance, data.amount, 'debit')

    // Update wallet balance
    await this.walletRepository_.update([{
      id: data.wallet_id,
      balance: newBalance,
    }], sharedContext)

    // Create transaction
    const [transaction] = await this.walletTransactionRepository_.create([{
      wallet_id: data.wallet_id,
      amount: data.amount,
      type: 'debit',
      reason: 'purchase',
      description: getTransactionDescription('purchase', data.description),
      reference_id: data.order_id,
      reference_type: 'order',
      order_id: data.order_id,
      payment_id: data.payment_id,
      balance_before: wallet.balance,
      balance_after: newBalance,
      metadata: data.metadata,
    }], sharedContext)

    // Emit event
    await this.eventBusModuleService_.emit([
      {
        eventName: "wallet.payment-processed",
        data: {
          walletId: data.wallet_id,
          orderId: data.order_id,
          amount: data.amount,
          newBalance,
          transactionId: transaction.id,
        },
      },
    ], sharedContext)

    return transaction
  }

  async refundWalletPayment(
    walletId: string,
    orderId: string,
    amount: number,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO> {
    const wallet = await this.retrieveWallet(walletId, {}, sharedContext)
    
    const validation = validateWalletTransaction(amount, 'credit', wallet.balance)
    if (!validation.valid) {
      throw new Error(validation.error)
    }

    const newBalance = calculateNewBalance(wallet.balance, amount, 'credit')

    // Update wallet balance
    await this.walletRepository_.update([{
      id: walletId,
      balance: newBalance,
    }], sharedContext)

    // Create transaction
    const [transaction] = await this.walletTransactionRepository_.create([{
      wallet_id: walletId,
      amount: amount,
      type: 'credit',
      reason: 'refund',
      description: `Refund for order ${orderId}`,
      reference_id: orderId,
      reference_type: 'order',
      order_id: orderId,
      balance_before: wallet.balance,
      balance_after: newBalance,
    }], sharedContext)

    // Emit event
    await this.eventBusModuleService_.emit([
      {
        eventName: "wallet.refund-processed",
        data: {
          walletId,
          orderId,
          amount,
          newBalance,
          transactionId: transaction.id,
        },
      },
    ], sharedContext)

    return transaction
  }

  async getWalletBalance(
    walletId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<{ balance: number; currency_code: string }> {
    const wallet = await this.retrieveWallet(walletId, {}, sharedContext)
    return {
      balance: wallet.balance,
      currency_code: wallet.currency_code,
    }
  }

  async getWalletTransactions(
    walletId: string,
    filters: FilterableWalletTransactionProps = {},
    config: ModulesSdkTypes.ModuleServiceFindOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO[]> {
    const transactions = await this.walletTransactionRepository_.findByWalletId(
      walletId,
      config.take,
      config.skip,
      sharedContext
    )

    return transactions
  }

  async listWallets(
    filters: FilterableWalletProps = {},
    config: ModulesSdkTypes.ModuleServiceFindOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletDTO[]> {
    const wallets = await this.walletRepository_.find(
      {
        where: filters,
        ...config,
      },
      sharedContext
    )

    return wallets
  }

  async listWalletTransactions(
    filters: FilterableWalletTransactionProps = {},
    config: ModulesSdkTypes.ModuleServiceFindOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO[]> {
    const transactions = await this.walletTransactionRepository_.find(
      {
        where: filters,
        ...config,
      },
      sharedContext
    )

    return transactions
  }

  async retrieveWallet(
    id: string,
    config: ModulesSdkTypes.ModuleServiceRetrieveOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletDTO> {
    const wallet = await this.walletRepository_.findOne(
      {
        where: { id },
        ...config,
      },
      sharedContext
    )

    if (!wallet) {
      throw new Error(`Wallet with id: ${id} was not found`)
    }

    return wallet
  }

  async retrieveWalletTransaction(
    id: string,
    config: ModulesSdkTypes.ModuleServiceRetrieveOptions = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<WalletTransactionDTO> {
    const transaction = await this.walletTransactionRepository_.findOne(
      {
        where: { id },
        ...config,
      },
      sharedContext
    )

    if (!transaction) {
      throw new Error(`WalletTransaction with id: ${id} was not found`)
    }

    return transaction
  }

  async deleteWallets(
    ids: string[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<void> {
    await this.walletRepository_.delete(ids, sharedContext)
  }

  async deleteWalletTransactions(
    ids: string[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<void> {
    await this.walletTransactionRepository_.delete(ids, sharedContext)
  }
}