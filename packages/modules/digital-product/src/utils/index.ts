import { generateEntityId } from "@medusajs/framework/utils"

export const generateDigitalProductId = (): string => {
  return generateEntityId("", "dp")
}

export const generateDigitalKeyId = (): string => {
  return generateEntityId("", "dk")
}

export const validateKeyFormat = (
  keyValue: string,
  keyType: string
): boolean => {
  if (!keyValue || keyValue.trim().length === 0) {
    return false
  }

  switch (keyType) {
    case 'license_key':
      // Basic validation for license keys (alphanumeric with optional hyphens)
      return /^[A-Z0-9\-]{5,50}$/i.test(keyValue.replace(/\s/g, ''))
    
    case 'activation_code':
      // Basic validation for activation codes
      return /^[A-Z0-9]{4,30}$/i.test(keyValue.replace(/\s/g, ''))
    
    case 'account_credentials':
      // JSON format for account credentials
      try {
        const parsed = JSON.parse(keyValue)
        return parsed.username && parsed.password
      } catch {
        return false
      }
    
    case 'download_link':
      // Basic URL validation
      try {
        new URL(keyValue)
        return true
      } catch {
        return false
      }
    
    default:
      return true
  }
}

export const isKeyExpired = (expiresAt: Date | null | undefined): boolean => {
  if (!expiresAt) {
    return false
  }
  return new Date() > expiresAt
}

export const canAssignKey = (
  key: DigitalKeyDTO,
  orderId: string,
  customerId: string
): boolean => {
  // Key must be available
  if (key.status !== 'available') {
    return false
  }
  
  // Key must not be expired
  if (isKeyExpired(key.expires_at)) {
    return false
  }
  
  // Key must not be already assigned to this order/customer
  if (key.order_id === orderId && key.customer_id === customerId) {
    return false
  }
  
  return true
}

export const formatKeyForDisplay = (
  key: DigitalKeyDTO,
  keyType: string
): string => {
  switch (keyType) {
    case 'license_key':
      // Format license keys with hyphens for better readability
      return key.key_value.replace(/([A-Z0-9]{4})(?=[A-Z0-9])/g, '$1-').toUpperCase()
    
    case 'activation_code':
      // Format activation codes in groups of 4
      return key.key_value.replace(/([A-Z0-9]{4})(?=[A-Z0-9])/g, '$1-').toUpperCase()
    
    case 'account_credentials':
      try {
        const credentials = JSON.parse(key.key_value)
        return `Username: ${credentials.username}`
      } catch {
        return 'Account Credentials'
      }
    
    case 'download_link':
      return 'Download Link'
    
    default:
      return key.key_value
  }
}