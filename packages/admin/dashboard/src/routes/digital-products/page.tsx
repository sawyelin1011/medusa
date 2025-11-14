import { RouteFocusModal } from "@medusajs/ui"
import { DigitalProductList } from "./components/digital-product-list"

export default function DigitalProducts() {
  return (
    <RouteFocusModal>
      <DigitalProductList />
    </RouteFocusModal>
  )
}