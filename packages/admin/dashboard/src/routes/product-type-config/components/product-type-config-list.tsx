import { 
  useQuery, 
  useMutation, 
  useQueryClient,
  QueryKey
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
import { PencilSquare, Trash } from "@medusajs/icons"
import { useNavigate } from "react-router-dom"
import { useState } from "react"

interface ProductTypeConfig {
  id: string
  name: string
  handle: string
  description?: string
  is_active: boolean
  created_at: string
}

export function ProductTypeConfigList() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isLoading, setIsLoading] = useState(false)

  const { data: productTypeConfigs, isLoading: isLoadingConfigs } = useQuery({
    queryKey: ["product-type-configs"],
    queryFn: async () => {
      const response = await fetch("/admin/product-type-configs")
      if (!response.ok) {
        throw new Error("Failed to fetch product type configs")
      }
      return response.json()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/admin/product-type-configs/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete product type config")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-type-configs"] })
      toast.success("Product type config deleted successfully")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: "Delete Product Type Config",
      description: "Are you sure you want to delete this product type configuration?",
    })

    if (confirmed) {
      deleteMutation.mutate(id)
    }
  }

  const handleEdit = (config: ProductTypeConfig) => {
    navigate(`/product-type-config/${config.id}/edit`)
  }

  const handleCreate = () => {
    navigate("/product-type-config/new")
  }

  if (isLoadingConfigs) {
    return <div>Loading...</div>
  }

  return (
    <Container>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Heading level="h1">Product Type Configurations</Heading>
          <Text className="text-ui-fg-subtle mt-2">
            Manage configurable product types with dynamic schemas
          </Text>
        </div>
        <Button onClick={handleCreate}>
          Create Product Type
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Handle</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {productTypeConfigs?.map((config: ProductTypeConfig) => (
            <TableRow key={config.id}>
              <TableCell>{config.name}</TableCell>
              <TableCell>{config.handle}</TableCell>
              <TableCell>{config.description || "-"}</TableCell>
              <TableCell>
                <Badge color={config.is_active ? "green" : "red"}>
                  {config.is_active ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(config.created_at).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="transparent"
                    size="small"
                    onClick={() => handleEdit(config)}
                  >
                    <PencilSquare />
                  </Button>
                  <Button
                    variant="transparent"
                    size="small"
                    onClick={() => handleDelete(config.id)}
                  >
                    <Trash />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {productTypeConfigs?.length === 0 && (
        <div className="text-center py-8">
          <Text className="text-ui-fg-muted">
            No product type configurations found
          </Text>
        </div>
      )}
    </Container>
  )
}