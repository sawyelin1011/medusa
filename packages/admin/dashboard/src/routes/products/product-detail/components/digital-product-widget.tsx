import { 
  useQuery 
} from "@tanstack/react-query"
import { 
  Heading, 
  Text, 
  Container,
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@medusajs/ui"
import { Coins, Key } from "@medusajs/icons"
import { useParams } from "react-router-dom"

interface DigitalProductWidgetProps {
  productId: string
}

export function DigitalProductWidget({ productId }: DigitalProductWidgetProps) {
  const { data: digitalProduct, isLoading } = useQuery({
    queryKey: ["digital-product-by-product", productId],
    queryFn: async () => {
      const response = await fetch(`/admin/digital-products/by-product/${productId}`)
      if (!response.ok) {
        if (response.status === 404) {
          return null
        }
        throw new Error("Failed to fetch digital product")
      }
      return response.json()
    },
    enabled: !!productId,
  })

  const { data: keysStats } = useQuery({
    queryKey: ["digital-keys-stats", digitalProduct?.id],
    queryFn: async () => {
      if (!digitalProduct?.id) return null
      const response = await fetch(`/admin/digital-products/${digitalProduct.id}/keys/stats`)
      if (!response.ok) {
        throw new Error("Failed to fetch keys stats")
      }
      return response.json()
    },
    enabled: !!digitalProduct?.id,
  })

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (!digitalProduct) {
    return (
      <Container className="mt-6">
        <div className="border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <Heading level="h3">Digital Product Configuration</Heading>
            <Button variant="secondary" size="small">
              <Key className="mr-2" />
              Configure as Digital Product
            </Button>
          </div>
          <Text className="text-ui-fg-subtle">
            This product is not configured as a digital product. Configure it to manage keys, fulfillment, and delivery settings.
          </Text>
        </div>
      </Container>
    )
  }

  return (
    <Container className="mt-6">
      <div className="space-y-6">
        {/* Digital Product Info */}
        <div className="border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <Heading level="h3">Digital Product Configuration</Heading>
            <Button variant="secondary" size="small">
              <Key className="mr-2" />
              Manage Keys
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <Text size="small" className="text-ui-fg-subtle">Type</Text>
              <Badge variant="secondary" className="mt-1">
                {digitalProduct.type.replace('_', ' ')}
              </Badge>
            </div>
            <div>
              <Text size="small" className="text-ui-fg-subtle">Fulfillment</Text>
              <Badge color={digitalProduct.fulfillment_type === 'instant' ? 'green' : 'blue'} className="mt-1">
                {digitalProduct.fulfillment_type}
              </Badge>
            </div>
            <div>
              <Text size="small" className="text-ui-fg-subtle">Auto Assign</Text>
              <Badge color={digitalProduct.auto_assign ? 'green' : 'red'} className="mt-1">
                {digitalProduct.auto_assign ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div>
              <Text size="small" className="text-ui-fg-subtle">Status</Text>
              <Badge color={digitalProduct.is_active ? 'green' : 'red'} className="mt-1">
                {digitalProduct.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>

          {digitalProduct.activation_instructions && (
            <div>
              <Text size="small" className="text-ui-fg-subtle mb-2">Activation Instructions</Text>
              <div className="text-sm bg-ui-bg-subtle rounded p-3">
                {digitalProduct.activation_instructions}
              </div>
            </div>
          )}
        </div>

        {/* Keys Statistics */}
        {keysStats && (
          <div className="border rounded-lg p-6">
            <Heading level="h3" className="mb-4">Keys Inventory</Heading>
            
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {keysStats.available}
                </div>
                <Text size="small" className="text-ui-fg-subtle">Available</Text>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {keysStats.assigned}
                </div>
                <Text size="small" className="text-ui-fg-subtle">Assigned</Text>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {keysStats.used}
                </div>
                <Text size="small" className="text-ui-fg-subtle">Used</Text>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {keysStats.total}
                </div>
                <Text size="small" className="text-ui-fg-subtle">Total</Text>
              </div>
            </div>

            {keysStats.available < 5 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <Text size="small" className="text-yellow-800">
                  ⚠️ Low keys inventory. Consider adding more keys to avoid fulfillment issues.
                </Text>
              </div>
            )}
          </div>
        )}

        {/* Delivery Instructions */}
        {digitalProduct.delivery_instructions && (
          <div className="border rounded-lg p-6">
            <Heading level="h3" className="mb-4">Delivery Instructions</Heading>
            <div className="text-sm bg-ui-bg-subtle rounded p-3">
              {digitalProduct.delivery_instructions}
            </div>
          </div>
        )}
      </div>
    </Container>
  )
}