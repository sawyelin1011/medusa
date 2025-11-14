export interface ProductTypeConfigDTO {
  id: string
  name: string
  handle: string
  description?: string | null
  schema_definition: Record<string, any>
  ui_components: Record<string, any>
  validation_rules: Record<string, any>
  is_active: boolean
  metadata?: Record<string, any> | null
  created_at?: Date
  updated_at?: Date
}

export interface CreateProductTypeConfigDTO {
  name: string
  handle?: string
  description?: string | null
  schema_definition: Record<string, any>
  ui_components: Record<string, any>
  validation_rules: Record<string, any>
  is_active?: boolean
  metadata?: Record<string, any> | null
}

export interface UpdateProductTypeConfigDTO {
  name?: string
  handle?: string
  description?: string | null
  schema_definition?: Record<string, any>
  ui_components?: Record<string, any>
  validation_rules?: Record<string, any>
  is_active?: boolean
  metadata?: Record<string, any> | null
}

export interface FilterableProductTypeConfigProps {
  id?: string | string[]
  name?: string | string[]
  handle?: string | string[]
  is_active?: boolean
  created_at?: any
  updated_at?: any
}

export interface FieldDefinition {
  name: string
  type: 'text' | 'number' | 'boolean' | 'select' | 'multiselect' | 'date' | 'json'
  label: string
  description?: string
  required?: boolean
  validation?: {
    min?: number
    max?: number
    pattern?: string
    options?: Array<{ label: string; value: any }>
  }
  ui_component?: string
  default_value?: any
}

export interface UIComponentConfig {
  component: string
  props?: Record<string, any>
  layout?: {
    width?: number
    order?: number
    group?: string
  }
}