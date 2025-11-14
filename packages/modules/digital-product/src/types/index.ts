export interface DigitalProductDTO {
  id: string
  product_id: string
  product_variant_id: string
  type: 'steam_key' | 'offline_account' | 'pre_order' | 'dlc' | 'subscription' | 'bundle'
  fulfillment_type: 'instant' | 'manual'
  delivery_instructions?: string | null
  activation_instructions?: string | null
  auto_assign: boolean
  is_active: boolean
  metadata?: Record<string, any> | null
  created_at?: Date
  updated_at?: Date
  keys?: DigitalKeyDTO[]
}

export interface DigitalKeyDTO {
  id: string
  digital_product_id: string
  key_value: string
  key_type: 'license_key' | 'account_credentials' | 'download_link' | 'activation_code'
  status: 'available' | 'assigned' | 'used' | 'expired' | 'revoked'
  order_id?: string | null
  order_item_id?: string | null
  customer_id?: string | null
  assigned_at?: Date | null
  used_at?: Date | null
  expires_at?: Date | null
  metadata?: Record<string, any> | null
  created_at?: Date
  updated_at?: Date
}

export interface CreateDigitalProductDTO {
  product_id: string
  product_variant_id: string
  type: 'steam_key' | 'offline_account' | 'pre_order' | 'dlc' | 'subscription' | 'bundle'
  fulfillment_type?: 'instant' | 'manual'
  delivery_instructions?: string | null
  activation_instructions?: string | null
  auto_assign?: boolean
  is_active?: boolean
  metadata?: Record<string, any> | null
}

export interface UpdateDigitalProductDTO {
  type?: 'steam_key' | 'offline_account' | 'pre_order' | 'dlc' | 'subscription' | 'bundle'
  fulfillment_type?: 'instant' | 'manual'
  delivery_instructions?: string | null
  activation_instructions?: string | null
  auto_assign?: boolean
  is_active?: boolean
  metadata?: Record<string, any> | null
}

export interface CreateDigitalKeyDTO {
  digital_product_id: string
  key_value: string
  key_type: 'license_key' | 'account_credentials' | 'download_link' | 'activation_code'
  expires_at?: Date | null
  metadata?: Record<string, any> | null
}

export interface UpdateDigitalKeyDTO {
  key_value?: string
  key_type?: 'license_key' | 'account_credentials' | 'download_link' | 'activation_code'
  status?: 'available' | 'assigned' | 'used' | 'expired' | 'revoked'
  expires_at?: Date | null
  metadata?: Record<string, any> | null
}

export interface FilterableDigitalProductProps {
  id?: string | string[]
  product_id?: string | string[]
  product_variant_id?: string | string[]
  type?: string | string[]
  fulfillment_type?: 'instant' | 'manual'
  is_active?: boolean
  created_at?: any
  updated_at?: any
}

export interface FilterableDigitalKeyProps {
  id?: string | string[]
  digital_product_id?: string | string[]
  key_type?: string | string[]
  status?: string | string[]
  order_id?: string | string[]
  customer_id?: string | string[]
  created_at?: any
  updated_at?: any
}

export interface KeyAssignmentDTO {
  key_id: string
  order_id: string
  order_item_id: string
  customer_id: string
  assigned_at: Date
}

export interface DigitalFulfillmentEvent {
  id: string
  key_id: string
  digital_product_id: string
  order_id: string
  customer_id: string
  event_type: 'assigned' | 'revealed' | 'failed'
  event_data: Record<string, any>
  created_at: Date
}