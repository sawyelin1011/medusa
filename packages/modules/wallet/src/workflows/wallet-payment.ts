import { WorkflowData, createWorkflow } from "@medusajs/framework/workflows-sdk"
import { WalletModuleService } from "@modules/wallet"

type StepInput = {
  walletId: string
  orderId: string
  amount: number
  currencyAmount: number
  paymentId?: string
  description?: string
}

export const processWalletPaymentStep = (
  input: StepInput
): WorkflowData => {
  return {
    action: "processWalletPayment",
    data: input,
  }
}

export const walletPaymentWorkflow = createWorkflow(
  "wallet-payment-workflow",
  function (input: StepInput) {
    const step1 = processWalletPaymentStep(input)
    
    return {
      payment: step1,
    }
  }
)