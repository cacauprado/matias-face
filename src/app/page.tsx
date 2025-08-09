"use client";
import React, { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { SystemStatusCard } from "@/components/dashboard/system-status-card";
import { RiskManagementCard } from "@/components/dashboard/risk-management-card";
import { AssetControlCard } from "@/components/dashboard/asset-control-card";
import { TradeLogCard } from "@/components/dashboard/trade-log-card";
import { addDays } from "date-fns";
import type { DateRange } from "react-day-picker";

type Status = "OPERANDO" | "PAUSADO - DDL" | "PAUSADO - MANUALMENTE" | "ERRO" | "PARANDO...";

const initialAssets = [
  {
    id: "BTC/USDT",
    pair: "BTC/USDT",
    pl24h: 150.25,
    tradesToday: 4,
    active: true,
    risk: 1.5,
    maxTrades: 10,
  },
  {
    id: "ETH/USDT",
    pair: "ETH/USDT",
    pl24h: -35.5,
    tradesToday: 2,
    active: true,
    risk: 2.0,
    maxTrades: 8,
  },
  {
    id: "SOL/USDT",
    pair: "SOL/USDT",
    pl24h: 88.0,
    tradesToday: 7,
    active: false,
    risk: 1.0,
    maxTrades: 15,
  },
  {
    id: "ADA/USDT",
    pair: "ADA/USDT",
    pl24h: 12.7,
    tradesToday: 11,
    active: true,
    risk: 0.75,
    maxTrades: 20,
  },
];

export default function Home() {
  // State for SystemStatusCard
  const [isPaused, setIsPaused] = useState(false);
  const [status, setStatus] = useState<Status>("OPERANDO");
  const [granularity, setGranularity] = useState("24h");
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  });

  // State for AssetControlCard
  const [assetData, setAssetData] = useState(initialAssets);

  // Sync AssetControlCard with SystemStatusCard
  useEffect(() => {
    const allPaused = assetData.every(asset => !asset.active);
    if (allPaused) {
      setIsPaused(true);
      setStatus("PAUSADO - MANUALMENTE");
    } else {
        const someActive = assetData.some(asset => asset.active);
        if(!isPaused && someActive) {
            setStatus("OPERANDO");
        }
    }
  }, [assetData, isPaused]);

  // Sync SystemStatusCard with AssetControlCard
  useEffect(() => {
    if (isPaused && status !== "PAUSADO - MANUALMENTE") {
      setStatus("PARANDO...");
      const timer = setTimeout(() => {
        setStatus("PAUSADO - MANUALMENTE");
        setAssetData((prev) => prev.map((asset) => ({ ...asset, active: false })));
      }, 1500); 
      return () => clearTimeout(timer);
    } else if (!isPaused && status !== "OPERANDO") {
      setStatus("OPERANDO");
      setAssetData((prev) => prev.map((asset) => ({ ...asset, active: true })));
    }
  }, [isPaused]);


  const handlePauseToggle = (checked: boolean) => {
    setIsPaused(checked);
  };
  
  const handleSwitchChange = (id: string, checked: boolean) => {
    setAssetData((prev) =>
      prev.map((asset) => (asset.id === id ? { ...asset, active: checked } : asset))
    );
  };

  const handleInputChange = (
    id: string,
    field: "risk" | "maxTrades",
    value: string
  ) => {
    const numValue = parseFloat(value);
    setAssetData((prev) =>
      prev.map((asset) =>
        asset.id === id ? { ...asset, [field]: isNaN(numValue) ? 0 : numValue } : asset
      )
    );
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-8">
          <SystemStatusCard
            isPaused={isPaused}
            status={status}
            granularity={granularity}
            date={date}
            onPauseToggle={handlePauseToggle}
            onGranularityChange={setGranularity}
            onDateChange={setDate}
          />
          <RiskManagementCard />
          <AssetControlCard 
            assetData={assetData}
            onSwitchChange={handleSwitchChange}
            onInputChange={handleInputChange}
          />
          <TradeLogCard />
        </div>
      </main>
    </div>
  );
}