import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { 
  RouteFocusModal, 
  Heading, 
  Text, 
  Button,
  Container,
  Select,
  Textarea,
  Switch,
  toast,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Input
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Plus, Trash } from "@medusajs/icons"

interface DigitalKey {
  id: string
  key_value: string
  key_type: string
  status: string
  expires_at?: string
  created_at: string
}

export default function ManageDigitalKeys() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [newKeys, setNewKeys] = useState("")
  const [keyType, setKeyType] = useState("license_key")

  const { data: digitalProduct, isLoading: isLoadingProduct } = useQuery({
    queryKey: ["digital-product", id],
    queryFn: async () => {
      const response = await fetch(`/admin/digital-products/${id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch digital product")
      }
      return response.json()
    },
    enabled: !!id,
  })

  const { data: keys, isLoading: isLoadingKeys } = useQuery({
    queryKey: ["digital-keys", id],
    queryFn: async () => {
      const response = await fetch(`/admin/digital-products/${id}/keys`)
      if (!response.ok) {
        throw new Error("Failed to fetch digital keys")
      }
      return response.json()
    },
    enabled: !!id,
  })

  const addKeysMutation = useMutation({
    mutationFn: async (data: { keys: string[], key_type: string }) => {
      const response = await fetch(`/admin/digital-products/${id}/keys`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error("Failed to add digital keys")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["digital-keys", id] })
      setNewKeys("")
      toast.success("Digital keys added successfully")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const deleteKeyMutation = useMutation({
    mutationFn: async (keyId: string) => {
      const response = await fetch(`/admin/digital-keys/${keyId}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete digital key")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["digital-keys", id] })
      toast.success("Digital key deleted successfully")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const handleAddKeys = () => {
    const keyArray = newKeys
      .split('\n')
      .map(key => key.trim())
      .filter(key => key.length > 0)

    if (keyArray.length === 0) {
      toast.error("Please enter at least one key")
      return
    }

    addKeysMutation.mutate({
      keys: keyArray,
      key_type: keyType,
    })
  }

  const handleDeleteKey = (keyId: string) => {
    deleteKeyMutation.mutate(keyId)
  }

  if (isLoadingProduct || isLoadingKeys) {
    return <div>Loading...</div>
  }

  return (
    <RouteFocusModal>
      <Container>
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="transparent"
            onClick={() => navigate(`/digital-products`)}
          >
            <ArrowLeft />
          </Button>
          <div>
            <Heading level="h1">Manage Digital Keys</Heading>
            <Text className="text-ui-fg-subtle mt-2">
              {digitalProduct?.product?.title} - {digitalProduct?.type}
            </Text>
          </div>
        </div>

        <div className="space-y-6">
          {/* Add Keys Section */}
          <div className="border rounded-lg p-6">
            <Heading level="h3" className="mb-4">Add New Keys</Heading>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Select
                  value={keyType}
                  onValueChange={setKeyType}
                >
                  <Select.Trigger>
                    <Select.Value placeholder="Select key type" />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="license_key">License Key</Select.Item>
                    <Select.Item value="activation_code">Activation Code</Select.Item>
                    <Select.Item value="account_credentials">Account Credentials</Select.Item>
                    <Select.Item value="download_link">Download Link</Select.Item>
                  </Select.Content>
                </Select>
              </div>
            </div>

            <Textarea
              placeholder="Enter keys, one per line..."
              value={newKeys}
              onChange={(e) => setNewKeys(e.target.value)}
              rows={6}
              className="font-mono text-sm mb-4"
            />

            <Button
              onClick={handleAddKeys}
              disabled={addKeysMutation.isPending || !newKeys.trim()}
            >
              <Plus className="mr-2" />
              Add Keys
            </Button>
          </div>

          {/* Keys List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Heading level="h3">Existing Keys</Heading>
              <Text className="text-ui-fg-subtle">
                {keys?.length || 0} keys total
              </Text>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key Value</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys?.map((key: DigitalKey) => (
                  <TableRow key={key.id}>
                    <TableCell className="font-mono text-sm">
                      {key.key_value}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {key.key_type.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        color={
                          key.status === 'available' ? 'green' :
                          key.status === 'assigned' ? 'blue' :
                          key.status === 'used' ? 'orange' : 'red'
                        }
                      >
                        {key.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(key.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {key.status === 'available' && (
                        <Button
                          variant="transparent"
                          size="small"
                          onClick={() => handleDeleteKey(key.id)}
                        >
                          <Trash />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {keys?.length === 0 && (
              <div className="text-center py-8 border rounded-lg">
                <Text className="text-ui-fg-muted">
                  No keys found for this digital product
                </Text>
              </div>
            )}
          </div>
        </div>
      </Container>
    </RouteFocusModal>
  )
}