import { RouteFocusModal } from "@medusajs/ui"
import { WalletList } from "./components/wallet-list"

export default function Wallet() {
  return (
    <RouteFocusModal>
      <WalletList />
    </RouteFocusModal>
  )
}