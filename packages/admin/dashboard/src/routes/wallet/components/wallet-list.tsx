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
  Input,
  Select
} from "@medusajs/ui"
import { PencilSquare, Coins } from "@medusajs/icons"
import { useNavigate } from "react-router-dom"
import { useState } from "react"

interface Wallet {
  id: string
  customer_id: string
  balance: number
  currency_code: string
  is_active: boolean
  created_at: string
  customer?: {
    email: string
    first_name?: string
    last_name?: string
  }
}

export function WalletList() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState("")
  const [currencyFilter, setCurrencyFilter] = useState("")

  const { data: wallets, isLoading: isLoadingWallets } = useQuery({
    queryKey: ["wallets", searchTerm, currencyFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (currencyFilter) params.append('currency_code', currencyFilter)
      
      const response = await fetch(`/admin/wallets?${params}`)
      if (!response.ok) {
        throw new Error("Failed to fetch wallets")
      }
      return response.json()
    },
  })

  const adjustBalanceMutation = useMutation({
    mutationFn: async ({ walletId, amount, reason }: {
      walletId: string
      amount: number
      reason: string
    }) => {
      const response = await fetch(`/admin/wallets/${walletId}/adjust`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount, reason }),
      })
      if (!response.ok) {
        throw new Error("Failed to adjust wallet balance")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      toast.success("Wallet balance adjusted successfully")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const handleManageTransactions = (wallet: Wallet) => {
    navigate(`/wallet/${wallet.id}/transactions`)
  }

  const handleAdjustBalance = (wallet: Wallet) => {
    // This would open a modal for balance adjustment
    const amount = prompt("Enter adjustment amount (positive for credit, negative for debit):")
    if (amount) {
      const reason = prompt("Enter reason for adjustment:") || "Manual adjustment"
      adjustBalanceMutation.mutate({
        walletId: wallet.id,
        amount: parseFloat(amount) * 100, // Convert to cents
        reason,
      })
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount / 100)
  }

  if (isLoadingWallets) {
    return <div>Loading...</div>
  }

  return (
    <Container>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Heading level="h1">Customer Wallets</Heading>
          <Text className="text-ui-fg-subtle mt-2">
            Manage customer wallets, balances, and transactions
          </Text>
        </div>
        <Button onClick={() => navigate("/wallet/top-up")}>
          <Coins className="mr-2" />
          Bulk Top-up
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Search by customer email or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-48">
          <Select
            value={currencyFilter}
            onValueChange={setCurrencyFilter}
          >
            <Select.Trigger>
              <Select.Value placeholder="All currencies" />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="">All currencies</Select.Item>
              <Select.Item value="USD">USD</Select.Item>
              <Select.Item value="EUR">EUR</Select.Item>
              <Select.Item value="GBP">GBP</Select.Item>
            </Select.Content>
          </Select>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Balance</TableHead>
            <TableHead>Currency</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {wallets?.map((wallet: Wallet) => (
            <TableRow key={wallet.id}>
              <TableCell>
                <div>
                  <div className="font-medium">
                    {wallet.customer?.email || `Customer ${wallet.customer_id}`}
                  </div>
                  {wallet.customer?.first_name && (
                    <div className="text-sm text-ui-fg-subtle">
                      {wallet.customer.first_name} {wallet.customer.last_name}
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="font-medium">
                  {formatCurrency(wallet.balance, wallet.currency_code)}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">
                  {wallet.currency_code}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge color={wallet.is_active ? 'green' : 'red'}>
                  {wallet.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(wallet.created_at).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="transparent"
                    size="small"
                    onClick={() => handleManageTransactions(wallet)}
                  >
                    Transactions
                  </Button>
                  <Button
                    variant="transparent"
                    size="small"
                    onClick={() => handleAdjustBalance(wallet)}
                  >
                    Adjust
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {wallets?.length === 0 && (
        <div className="text-center py-8">
          <Text className="text-ui-fg-muted">
            No wallets found
          </Text>
        </div>
      )}
    </Container>
  )
}