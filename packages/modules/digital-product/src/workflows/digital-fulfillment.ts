import { 
  createWorkflow, 
  WorkflowResponse, 
  transform,
  when
} from "@medusajs/framework/workflows-sdk"
import { 
  DigitalProductModuleService,
  WalletModuleService 
} from "@modules"

type DigitalFulfillmentWorkflowInput = {
  digitalProductId: string
  orderId: string
  orderItemId: string
  customerId: string
  autoAssign?: boolean
}

export const digitalFulfillmentWorkflow = createWorkflow(
  "digital-fulfillment",
  function (input: DigitalFulfillmentWorkflowInput) {
    // Get digital product details
    const digitalProduct = transform({ input }, ({ input }) => {
      return {
        id: input.digitalProductId,
      }
    })

    // Check if auto-assignment is enabled
    const shouldAssign = when({ input }, ({ input }) => {
      return input.autoAssign !== false
    })

    // Assign key if auto-assignment is enabled
    const assignedKey = shouldAssign.then(() => {
      return transform({ input }, ({ input }) => {
        return {
          digitalProductId: input.digitalProductId,
          orderId: input.orderId,
          orderItemId: input.orderItemId,
          customerId: input.customerId,
        }
      })
    })

    return new WorkflowResponse({
      digitalProduct,
      assignedKey,
    })
  }
)