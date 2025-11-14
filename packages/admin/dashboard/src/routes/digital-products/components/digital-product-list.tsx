import { 
  useQuery, 
  useMutation, 
  useQueryClient
} from "@tanstack/react-query"
import { 
  Heading, 
  Text, 
  Button,
  Container,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Badge,
  toast,
  confirm
} from "@medusajs/ui"
import { PencilSquare, Trash, Plus } from "@medusajs/icons"
import { useNavigate } from "react-router-dom"
import { useState } from "react"

interface DigitalProduct {
  id: string
  product_id: string
  product_variant_id: string
  type: string
  fulfillment_type: string
  auto_assign: boolean
  is_active: boolean
  created_at: string
  product?: {
    title: string
  }
  keys_count?: number
  available_keys_count?: number
}

export function DigitalProductList() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: digitalProducts, isLoading: isLoadingProducts } = useQuery({
    queryKey: ["digital-products"],
    queryFn: async () => {
      const response = await fetch("/admin/digital-products")
      if (!response.ok) {
        throw new Error("Failed to fetch digital products")
      }
      return response.json()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/admin/digital-products/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete digital product")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["digital-products"] })
      toast.success("Digital product deleted successfully")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: "Delete Digital Product",
      description: "Are you sure you want to delete this digital product?",
    })

    if (confirmed) {
      deleteMutation.mutate(id)
    }
  }

  const handleEdit = (product: DigitalProduct) => {
    navigate(`/digital-products/${product.id}/edit`)
  }

  const handleManageKeys = (product: DigitalProduct) => {
    navigate(`/digital-products/${product.id}/keys`)
  }

  const handleCreate = () => {
    navigate("/digital-products/new")
  }

  if (isLoadingProducts) {
    return <div>Loading...</div>
  }

  return (
    <Container>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Heading level="h1">Digital Products</Heading>
          <Text className="text-ui-fg-subtle mt-2">
            Manage digital products, keys, and fulfillment settings
          </Text>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2" />
          Create Digital Product
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Fulfillment</TableHead>
            <TableHead>Keys</TableHead>
            <TableHead>Auto Assign</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {digitalProducts?.map((product: DigitalProduct) => (
            <TableRow key={product.id}>
              <TableCell>
                <div>
                  <div className="font-medium">
                    {product.product?.title || `Product ${product.product_id}`}
                  </div>
                  <div className="text-sm text-ui-fg-subtle">
                    Variant: {product.product_variant_id}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">
                  {product.type.replace('_', ' ')}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge color={product.fulfillment_type === 'instant' ? 'green' : 'blue'}>
                  {product.fulfillment_type}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {product.available_keys_count || 0} / {product.keys_count || 0}
                  <div className="text-ui-fg-subtle">
                    Available / Total
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge color={product.auto_assign ? 'green' : 'red'}>
                  {product.auto_assign ? 'Yes' : 'No'}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge color={product.is_active ? 'green' : 'red'}>
                  {product.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="transparent"
                    size="small"
                    onClick={() => handleManageKeys(product)}
                  >
                    Keys
                  </Button>
                  <Button
                    variant="transparent"
                    size="small"
                    onClick={() => handleEdit(product)}
                  >
                    <PencilSquare />
                  </Button>
                  <Button
                    variant="transparent"
                    size="small"
                    onClick={() => handleDelete(product.id)}
                  >
                    <Trash />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {digitalProducts?.length === 0 && (
        <div className="text-center py-8">
          <Text className="text-ui-fg-muted">
            No digital products found
          </Text>
        </div>
      )}
    </Container>
  )
}