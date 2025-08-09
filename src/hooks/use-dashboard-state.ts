
"use client";
import { useState, useEffect } from "react";
import { addDays } from "date-fns";
import type { DateRange } from "react-day-picker";

export type Status = "OPERANDO" | "PAUSADO - DDL" | "PAUSADO - MANUALMENTE" | "ERRO" | "PARANDO...";

export interface Asset {
  id: string;
  pair: string;
  pl24h: number;
  tradesToday: number;
  active: boolean;
  risk: number;
  maxTrades: number;
}

const initialAssets: Asset[] = [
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
    active: true,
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


export function useDashboardState() {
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
  const [assetLimitDialogOpen, setAssetLimitDialogOpen] = useState(false);
  const [pendingAssetId, setPendingAssetId] = useState<string | null>(null);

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
      }
    }
  }, [isPaused, status]);

  const handlePauseToggle = (checked: boolean) => {
    setIsPaused(checked);
  };
  
  const activateAsset = (id: string) => {
    setAssetData((prev) =>
      prev.map((asset) => (asset.id === id ? { ...asset, active: true } : asset))
    );
  };

  const handleSwitchChange = (id: string, checked: boolean) => {
    if (!checked) {
        setAssetData((prev) =>
          prev.map((asset) => (asset.id === id ? { ...asset, active: false } : asset))
        );
        return;
    }

    if (isPaused) {
        setSelectedAssetId(id);
        setDialogOpen(true);
        return;
    }

    const activeAssetsCount = assetData.filter(asset => asset.active).length;
    if (activeAssetsCount >= 4) {
        setPendingAssetId(id);
        setAssetLimitDialogOpen(true);
    } else {
        activateAsset(id);
    }
  };

  const handleConfirmActivate = () => {
    if (selectedAssetId) {
        const activeAssetsCount = assetData.filter(asset => asset.active).length;
        if (activeAssetsCount >= 4) {
            setPendingAssetId(selectedAssetId);
            setAssetLimitDialogOpen(true);
        } else {
            activateAsset(selectedAssetId);
            setIsPaused(false); 
            setStatus("OPERANDO");
        }
    }
    setDialogOpen(false);
    setSelectedAssetId(null);
  };

  const handleCancelActivate = () => {
    setDialogOpen(false);
    setSelectedAssetId(null);
  };

  const handleConfirmAssetLimit = () => {
    if (pendingAssetId) {
        activateAsset(pendingAssetId);
        if (isPaused) {
            setIsPaused(false);
            setStatus("OPERANDO");
        }
    }
    setAssetLimitDialogOpen(false);
    setPendingAssetId(null);
  };

  const handleCancelAssetLimit = () => {
    setAssetLimitDialogOpen(false);
    setPendingAssetId(null);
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
  
  const handleAddAsset = (pair: string) => {
    const newAsset: Asset = {
      id: pair,
      pair: pair,
      pl24h: 0,
      tradesToday: 0,
      active: true,
      risk: 1.0,
      maxTrades: 10,
    };
    const activeAssetsCount = assetData.filter(asset => asset.active).length;
    if (activeAssetsCount >= 4) {
        setPendingAssetId(newAsset.id);
        setAssetData(prev => [...prev, {...newAsset, active: false}]);
        setAssetLimitDialogOpen(true);
    } else {
        setAssetData(prev => [...prev, newAsset]);
    }
  };

  const handleDateChange = (newDate: DateRange | undefined) => {
    setDate(newDate);
    setGranularity("custom");
  }

  return {
    isPaused,
    status,
    pauseReason,
    granularity,
    date,
    assetData,
    dialogOpen,
    assetLimitDialogOpen,
    setDialogOpen,
    setAssetLimitDialogOpen,
    handlePauseToggle,
    onGranularityChange: setGranularity,
    handleDateChange,
    onSwitchChange: handleSwitchChange,
    onInputChange: handleInputChange,
    onAddAsset: handleAddAsset,
    handleConfirmActivate,
    handleCancelActivate,
    handleConfirmAssetLimit,
    handleCancelAssetLimit
  };
}
