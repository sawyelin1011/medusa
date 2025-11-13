import { 
  createWorkflow, 
  WorkflowResponse, 
  transform,
  parallel
} from "@medusajs/framework/workflows-sdk"
import { WalletModuleService } from "@modules"

type HybridPaymentWorkflowInput = {
  orderId: string
  customerId: string
  totalAmount: number
  walletAmount: number
  currencyAmount: number
  currencyCode: string
  paymentId?: string
}

export const hybridPaymentWorkflow = createWorkflow(
  "hybrid-payment",
  function (input: HybridPaymentWorkflowInput) {
    // Get or create customer wallet
    const wallet = transform({ input }, ({ input }) => {
      return {
        customerId: input.customerId,
        currencyCode: input.currencyCode,
      }
    })

    // Process wallet payment
    const walletTransaction = transform({ input }, ({ input }) => {
      return {
        walletId: "", // Will be filled by wallet service
        orderId: input.orderId,
        amount: input.walletAmount,
        paymentId: input.paymentId,
        description: `Payment for order ${input.orderId}`,
      }
    })

    // Process remaining currency payment (this would integrate with payment module)
    const currencyPayment = transform({ input }, ({ input }) => {
      return {
        orderId: input.orderId,
        amount: input.currencyAmount,
        currencyCode: input.currencyCode,
        paymentId: input.paymentId,
      }
    })

    // Execute both payments in parallel
    const [walletResult, currencyResult] = parallel([
      walletTransaction,
      currencyPayment
    ])

    return new WorkflowResponse({
      walletPayment: walletResult,
      currencyPayment: currencyResult,
      totalProcessed: input.walletAmount + input.currencyAmount,
    })
  }
)