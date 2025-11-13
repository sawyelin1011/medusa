import { 
  SubscriberArgs,
  SubscriberConfig,
} from "@medusajs/framework"
import { DigitalProductModuleService } from "@modules/digital-product"

export default async function digitalProductKeyAssignedHandler({
  data,
  container,
}: SubscriberArgs<{ 
  digitalProductId: string
  keyId: string
  orderId: string
  orderItemId: string
  customerId: string
  assignedAt: Date
}>) {
  const digitalProductService: DigitalProductModuleService = 
    container.resolve("digitalProduct")

  try {
    // Log the key assignment
    console.log(`Digital key assigned: ${data.keyId} for order ${data.orderId}`)
    
    // Additional logic could include:
    // - Sending notifications to customers
    // - Updating inventory
    // - Triggering fulfillment workflows
    // - Logging to external systems
    
  } catch (error) {
    console.error("Error handling digital product key assignment:", error)
  }
}

export const config: SubscriberConfig = {
  event: "digital-product.key-assigned",
  context: {
    subscriberId: "digital-product-key-assigned-handler",
  },
}