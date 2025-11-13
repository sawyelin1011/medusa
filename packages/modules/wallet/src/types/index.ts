export interface WalletDTO {
  id: string
  customer_id: string
  balance: number
  currency_code: string
  is_active: boolean
  metadata?: Record<string, any> | null
  created_at?: Date
  updated_at?: Date
  transactions?: WalletTransactionDTO[]
}

export interface WalletTransactionDTO {
  id: string
  wallet_id: string
  amount: number
  type: 'credit' | 'debit'
  reason: 'top_up' | 'purchase' | 'refund' | 'adjustment' | 'bonus' | 'expiration'
  description?: string | null
  reference_id?: string | null
  reference_type?: 'order' | 'payment' | 'manual' | 'system' | null
  order_id?: string | null
  payment_id?: string | null
  balance_before: number
  balance_after: number
  metadata?: Record<string, any> | null
  created_at?: Date
  updated_at?: Date
}

export interface CreateWalletDTO {
  customer_id: string
  balance?: number
  currency_code?: string
  is_active?: boolean
  metadata?: Record<string, any> | null
}

export interface UpdateWalletDTO {
  balance?: number
  currency_code?: string
  is_active?: boolean
  metadata?: Record<string, any> | null
}

export interface CreateWalletTransactionDTO {
  wallet_id: string
  amount: number
  type: 'credit' | 'debit'
  reason: 'top_up' | 'purchase' | 'refund' | 'adjustment' | 'bonus' | 'expiration'
  description?: string | null
  reference_id?: string | null
  reference_type?: 'order' | 'payment' | 'manual' | 'system' | null
  order_id?: string | null
  payment_id?: string | null
  metadata?: Record<string, any> | null
}

export interface FilterableWalletProps {
  id?: string | string[]
  customer_id?: string | string[]
  currency_code?: string | string[]
  is_active?: boolean
  created_at?: any
  updated_at?: any
}

export interface FilterableWalletTransactionProps {
  id?: string | string[]
  wallet_id?: string | string[]
  type?: string | string[]
  reason?: string | string[]
  reference_type?: string | string[]
  order_id?: string | string[]
  payment_id?: string | string[]
  created_at?: any
  updated_at?: any
}

export interface WalletTopUpDTO {
  wallet_id: string
  amount: number
  payment_id?: string
  description?: string | null
  metadata?: Record<string, any> | null
}

export interface WalletBalanceAdjustmentDTO {
  wallet_id: string
  amount: number
  reason: 'adjustment' | 'bonus' | 'expiration'
  description?: string | null
  metadata?: Record<string, any> | null
}

export interface WalletPaymentDTO {
  wallet_id: string
  order_id: string
  amount: number
  payment_id?: string
  description?: string | null
  metadata?: Record<string, any> | null
}