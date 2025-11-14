import { generateEntityId } from "@medusajs/framework/utils"

export const generateWalletId = (): string => {
  return generateEntityId("", "wal")
}

export const generateWalletTransactionId = (): string => {
  return generateEntityId("", "wt")
}

export const validateWalletTransaction = (
  amount: number,
  type: 'credit' | 'debit',
  currentBalance: number
): { valid: boolean; error?: string } => {
  if (amount <= 0) {
    return { valid: false, error: "Amount must be greater than 0" }
  }

  if (type === 'debit' && amount > currentBalance) {
    return { valid: false, error: "Insufficient balance" }
  }

  return { valid: true }
}

export const calculateNewBalance = (
  currentBalance: number,
  amount: number,
  type: 'credit' | 'debit'
): number => {
  if (type === 'credit') {
    return currentBalance + amount
  } else {
    return currentBalance - amount
  }
}

export const formatCurrencyAmount = (
  amount: number,
  currencyCode: string = "USD"
): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
  }).format(amount / 100) // Assuming amount is in cents
}

export const parseCurrencyAmount = (amount: string): number => {
  // Remove currency symbols and convert to cents
  return Math.round(parseFloat(amount.replace(/[^0-9.-]/g, '')) * 100)
}

export const isValidCurrency = (currencyCode: string): boolean => {
  try {
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    })
    return true
  } catch {
    return false
  }
}

export const getTransactionDescription = (
  reason: string,
  description?: string | null,
  referenceType?: string | null
): string => {
  if (description) {
    return description
  }

  const defaultDescriptions: Record<string, string> = {
    top_up: 'Wallet Top Up',
    purchase: 'Purchase',
    refund: 'Refund',
    adjustment: 'Balance Adjustment',
    bonus: 'Bonus Credit',
    expiration: 'Balance Expiration',
  }

  return defaultDescriptions[reason] || 'Wallet Transaction'
}