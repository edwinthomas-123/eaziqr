import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { PricingCheckout } from "@/components/pricing/PricingCheckout";

export default function PricingPage() {
  return (
    <div className="min-h-full flex flex-col bg-[#f8f9fb]">
      <AppHeader active="pricing" />
      <main className="flex-1">
        <PricingCheckout />
      </main>
      <AppFooter />
    </div>
  );
}
