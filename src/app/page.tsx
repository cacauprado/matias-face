"use client";
import React, { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { SystemStatusCard } from "@/components/dashboard/system-status-card";
import { RiskManagementCard } from "@/components/dashboard/risk-management-card";
import { AssetControlCard } from "@/components/dashboard/asset-control-card";
import { TradeLogCard } from "@/components/dashboard/trade-log-card";
import { addDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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
  const [isPaused, setIsPaused] = useState(false);
  const [status, setStatus] = useState<Status>("OPERANDO");
  const [pauseReason, setPauseReason] = useState("");
  const [granularity, setGranularity] = useState("24h");
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  });
  const [assetData, setAssetData] = useState(initialAssets);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  useEffect(() => {
    const allPaused = assetData.every(asset => !asset.active);
    if (allPaused && status !== "PAUSADO - DDL") {
      setIsPaused(true);
      setStatus("PAUSADO - MANUALMENTE");
      setPauseReason("Pausa manual de todas as operações.");
    } else {
        const someActive = assetData.some(asset => asset.active);
        if(!isPaused && someActive && status !== "ERRO" && status !== "PAUSADO - DDL") {
            setStatus("OPERANDO");
            setPauseReason("");
        }
    }
  }, [assetData, isPaused, status]);

  useEffect(() => {
    if (isPaused) {
      if (status !== "PAUSADO - MANUALMENTE" && status !== "PAUSADO - DDL") {
        setStatus("PARANDO...");
        setPauseReason("Pausa manual de todas as operações.");
        const timer = setTimeout(() => {
          setStatus("PAUSADO - MANUALMENTE");
          setAssetData((prev) => prev.map((asset) => ({ ...asset, active: false })));
        }, 1500); 
        return () => clearTimeout(timer);
      }
    } else {
      if(status === "PAUSADO - MANUALMENTE") {
         setStatus("OPERANDO");
         setPauseReason("");
         // We don't auto-reactivate all assets, user must do it manually or use a "reactivate all" button if we add one.
      }
    }
  }, [isPaused, status]);


  const handlePauseToggle = (checked: boolean) => {
    setIsPaused(checked);
  };
  
  const handleSwitchChange = (id: string, checked: boolean) => {
    if (isPaused && checked) {
        setSelectedAssetId(id);
        setDialogOpen(true);
    } else {
        setAssetData((prev) =>
          prev.map((asset) => (asset.id === id ? { ...asset, active: checked } : asset))
        );
    }
  };

  const handleConfirmActivate = () => {
    if (selectedAssetId) {
        setAssetData((prev) =>
          prev.map((asset) =>
            asset.id === selectedAssetId ? { ...asset, active: true } : asset
          )
        );
        setIsPaused(false); 
        setStatus("OPERANDO");
    }
    setDialogOpen(false);
    setSelectedAssetId(null);
  };

  const handleCancelActivate = () => {
    setDialogOpen(false);
    setSelectedAssetId(null);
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
  
  const handleAddAsset = () => {
    // This is a placeholder for a more complex implementation
    // like opening a dialog to enter the new asset details.
    const newId = `NEW/${Date.now()}`;
    const newAsset = {
      id: newId,
      pair: "NOVO/PAR",
      pl24h: 0,
      tradesToday: 0,
      active: true,
      risk: 1.0,
      maxTrades: 10,
    };
    setAssetData(prev => [...prev, newAsset]);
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
            onAddAsset={handleAddAsset}
          />
          <TradeLogCard />
        </div>
      </main>
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Ativação</AlertDialogTitle>
            <AlertDialogDescription>
              Todas as atividades foram pausadas por: "{pauseReason}". Deseja reativar a operação para este par?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelActivate}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmActivate}>Sim</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
