import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { 
  RouteFocusModal, 
  Heading, 
  Text, 
  Button,
  Container,
  Input,
  Textarea,
  Switch,
  toast
} from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"

interface ProductTypeConfigForm {
  name: string
  handle: string
  description: string
  is_active: boolean
  schema_definition: Record<string, any>
  ui_components: Record<string, any>
  validation_rules: Record<string, any>
}

export default function CreateProductTypeConfig() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState<ProductTypeConfigForm>({
    name: "",
    handle: "",
    description: "",
    is_active: true,
    schema_definition: {
      fields: []
    },
    ui_components: {
      components: {}
    },
    validation_rules: {}
  })

  const createMutation = useMutation({
    mutationFn: async (data: ProductTypeConfigForm) => {
      const response = await fetch("/admin/product-type-configs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error("Failed to create product type config")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-type-configs"] })
      toast.success("Product type config created successfully")
      navigate("/product-type-config")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  const handleInputChange = (field: keyof ProductTypeConfigForm, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <RouteFocusModal>
      <Container>
        <div className="mb-6">
          <Heading level="h1">Create Product Type Configuration</Heading>
          <Text className="text-ui-fg-subtle mt-2">
            Define a new product type with custom fields and validation rules
          </Text>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Input
                label="Name"
                placeholder="Steam Game"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required
              />
            </div>
            <div>
              <Input
                label="Handle"
                placeholder="steam-game"
                value={formData.handle}
                onChange={(e) => handleInputChange("handle", e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Textarea
              label="Description"
              placeholder="Digital games delivered as Steam keys"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              checked={formData.is_active}
              onCheckedChange={(checked) => handleInputChange("is_active", checked)}
            />
            <Text size="small">Active</Text>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Schema Definition (JSON)
            </label>
            <Textarea
              placeholder='{"fields": [{"name": "platform", "type": "text", "required": true}]}'
              value={JSON.stringify(formData.schema_definition, null, 2)}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value)
                  handleInputChange("schema_definition", parsed)
                } catch (error) {
                  // Handle invalid JSON gracefully
                }
              }}
              rows={8}
              className="font-mono text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              type="button"
              onClick={() => navigate("/product-type-config")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={createMutation.isPending}
            >
              Create Product Type
            </Button>
          </div>
        </form>
      </Container>
    </RouteFocusModal>
  )
}