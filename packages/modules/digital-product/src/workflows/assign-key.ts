import { WorkflowData, createWorkflow } from "@medusajs/framework/workflows-sdk"
import { DigitalProductModuleService } from "@modules/digital-product"

type StepInput = {
  digitalProductId: string
  orderId: string
  orderItemId: string
  customerId: string
  autoAssign?: boolean
}

export const assignDigitalKeyStep = (
  input: StepInput
): WorkflowData => {
  return {
    action: "assignDigitalKey",
    data: input,
  }
}

export const digitalFulfillmentWorkflow = createWorkflow(
  "digital-fulfillment-workflow",
  function (input: StepInput) {
    const step1 = assignDigitalKeyStep(input)
    
    return {
      assigned: step1,
    }
  }
)