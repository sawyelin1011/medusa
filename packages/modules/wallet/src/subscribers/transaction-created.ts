import { 
  SubscriberArgs,
  SubscriberConfig,
} from "@medusajs/framework"
import { WalletModuleService } from "@modules/wallet"

export default async function walletTransactionCreatedHandler({
  data,
  container,
}: SubscriberArgs<{ 
  walletId: string
  transactionId: string
  amount: number
  type: string
  reason: string
  newBalance: number
}>) {
  const walletService: WalletModuleService = 
    container.resolve("wallet")

  try {
    // Log the transaction
    console.log(`Wallet transaction created: ${data.transactionId} for wallet ${data.walletId}`)
    
    // Additional logic could include:
    // - Sending email notifications for large transactions
    // - Updating customer loyalty points
    // - Triggering bonus calculations
    // - Syncing with accounting systems
    
    // Example: Send notification for large top-ups
    if (data.reason === 'top_up' && data.amount > 5000) { // $50.00+
      console.log(`Large top-up detected: $${data.amount / 100} for wallet ${data.walletId}`)
      // Could trigger notification service here
    }
    
  } catch (error) {
    console.error("Error handling wallet transaction created:", error)
  }
}

export const config: SubscriberConfig = {
  event: "wallet.transaction-created",
  context: {
    subscriberId: "wallet-transaction-created-handler",
  },
}