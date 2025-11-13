import { RouteFocusModal } from "@medusajs/ui"
import { ProductTypeConfigList } from "./components/product-type-config-list"

export default function ProductTypeConfigListPage() {
  return (
    <RouteFocusModal>
      <ProductTypeConfigList />
    </RouteFocusModal>
  )
}