import { toHandle } from "@medusajs/framework/utils"

export const generateHandle = (name: string): string => {
  return toHandle(name)
}

export const validateSchemaDefinition = (schema: Record<string, any>): boolean => {
  if (!schema || typeof schema !== 'object') {
    return false
  }
  
  // Basic validation - ensure it has fields array
  if (!schema.fields || !Array.isArray(schema.fields)) {
    return false
  }
  
  // Validate each field
  for (const field of schema.fields) {
    if (!field.name || !field.type) {
      return false
    }
    
    const validTypes = ['text', 'number', 'boolean', 'select', 'multiselect', 'date', 'json']
    if (!validTypes.includes(field.type)) {
      return false
    }
  }
  
  return true
}

export const validateUIComponents = (components: Record<string, any>): boolean => {
  if (!components || typeof components !== 'object') {
    return false
  }
  
  // Basic validation - ensure it has components object
  if (!components.components || typeof components.components !== 'object') {
    return false
  }
  
  return true
}

export const mergeSchemas = (
  baseSchema: Record<string, any>,
  additionalFields: Array<any>
): Record<string, any> => {
  const merged = { ...baseSchema }
  
  if (additionalFields && additionalFields.length > 0) {
    if (!merged.fields) {
      merged.fields = []
    }
    merged.fields.push(...additionalFields)
  }
  
  return merged
}