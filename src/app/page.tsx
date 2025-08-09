import { Header } from "@/components/header";
import { SystemStatusCard } from "@/components/dashboard/system-status-card";
import { RiskManagementCard } from "@/components/dashboard/risk-management-card";
import { AssetControlCard } from "@/components/dashboard/asset-control-card";
import { TradeLogCard } from "@/components/dashboard/trade-log-card";

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-8">
          <SystemStatusCard />
          <RiskManagementCard />
          <AssetControlCard />
          <TradeLogCard />
        </div>
      </main>
    </div>
  );
}
