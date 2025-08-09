
"use client";
import { useState, useEffect } from "react";
import { addDays } from "date-fns";
import type { DateRange } from "react-day-picker";

export type Status = "OPERANDO" | "PAUSADO - DDL" | "PAUSADO - MANUALMENTE" | "ERRO" | "PARANDO...";
export type AssetStatus = 'OPERANDO' | 'PAUSADO' | 'COOLDOWN';

export interface Asset {
  id: string;
  pair: string;
  status: AssetStatus;
  cooldownTime?: number;
  cooldownReason?: string;
  cooldownEndDate?: Date;
  pl24h: number;
  tradesToday: number;
  active: boolean;
  risk: number;
  maxTrades: number;
  exposure: number;
  exposurePercentageOfPairCap: number;
  volume: number;
}

const initialAssets: Asset[] = [
  {
    id: "BTC/USDT",
    pair: "BTC/USDT",
    status: 'OPERANDO',
    pl24h: 150.25,
    tradesToday: 4,
    active: true,
    risk: 1.0,
    maxTrades: 10,
    exposure: 12500,
    exposurePercentageOfPairCap: 31,
    volume: 500000,
  },
  {
    id: "ETH/USDT",
    pair: "ETH/USDT",
    status: 'COOLDOWN',
    cooldownTime: 120,
    cooldownReason: '3 perdas consecutivas',
    cooldownEndDate: new Date(Date.now() + 120 * 1000),
    pl24h: -35.5,
    tradesToday: 2,
    active: false,
    risk: 1.0,
    maxTrades: 8,
    exposure: 2500,
    exposurePercentageOfPairCap: 15,
    volume: 250000,
  },
  {
    id: "SOL/USDT",
    pair: "SOL/USDT",
    status: 'OPERANDO',
    pl24h: 88.0,
    tradesToday: 7,
    active: true,
    risk: 0.75,
    maxTrades: 15,
    exposure: 500,
    exposurePercentageOfPairCap: 5,
    volume: 80000,
  },
  {
    id: "ADA/USDT",
    pair: "ADA/USDT",
    status: 'PAUSADO',
    pl24h: 12.7,
    tradesToday: 11,
    active: false,
    risk: 0.5,
    maxTrades: 20,
    exposure: 0,
    exposurePercentageOfPairCap: 0,
    volume: 40000,
  },
];


export function useDashboardState() {
  const [isPaused, setIsPaused] = useState(false);
  const [status, setStatus] = useState<Status>("OPERANDO");
  const [pauseReason, setPauseReason] = useState("");
  const [granularity, setGranularity] = useState("24h");
  const [date, setDate] = useState<DateRange | undefined>();
  const [assetData, setAssetData] = useState(initialAssets);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [assetLimitDialogOpen, setAssetLimitDialogOpen] = useState(false);
  const [pendingAssetId, setPendingAssetId] = useState<string | null>(null);
  const [deleteAssetDialogOpen, setDeleteAssetDialogOpen] = useState(false);
  const [assetToDeleteId, setAssetToDeleteId] = useState<string | null>(null);
  const [openPositionsWarningDialogOpen, setOpenPositionsWarningDialogOpen] = useState(false);

    useEffect(() => {
    const cooldownIntervals = new Map<string, NodeJS.Timeout>();

    assetData.forEach(asset => {
      if (asset.status === 'COOLDOWN' && asset.cooldownTime && asset.cooldownTime > 0) {
        const intervalId = setInterval(() => {
          setAssetData(prevData =>
            prevData.map(a => {
              if (a.id === asset.id && a.status === 'COOLDOWN' && a.cooldownTime) {
                const newTime = a.cooldownTime - 1;
                if (newTime <= 0) {
                  // When cooldown ends, change status to 'PAUSADO' but keep it inactive
                  return { ...a, cooldownTime: 0, status: 'PAUSADO' };
                }
                return { ...a, cooldownTime: newTime };
              }
              return a;
            })
          );
        }, 1000);
        cooldownIntervals.set(asset.id, intervalId);
      }
    });

    return () => {
      cooldownIntervals.forEach(intervalId => clearInterval(intervalId));
    };
  }, [assetData]);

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
          setAssetData((prev) => prev.map((asset) => ({ ...asset, active: false, status: 'PAUSADO' })));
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

  const getPeriodLabel = () => {
    if (granularity !== "custom" || !date?.from) {
      return ""; // Return empty for presets or if custom date is not set
    }
    // For custom, calculate the difference in days.
    const to = date.to || date.from; // If 'to' is not set, use 'from'
    const diffTime = Math.abs(to.getTime() - date.from.getTime());
    // Add 1 to include the start day, then ceil.
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  
    if (diffDays === 0) return "1d";
    return `${diffDays}d`;
  };
  

  const handlePauseToggle = (checked: boolean) => {
    setIsPaused(checked);
  };
  
  const activateAsset = (id: string) => {
    setAssetData((prev) =>
      prev.map((asset) => (asset.id === id ? { ...asset, active: true, status: 'OPERANDO' } : asset))
    );
  };

  const handleSwitchChange = (id: string, checked: boolean) => {
    const asset = assetData.find(a => a.id === id);
    if (!asset) return;
  
    if (!checked) {
        setAssetData((prev) =>
          prev.map((asset) => (asset.id === id ? { ...asset, active: false, status: 'PAUSADO' } : asset))
        );
        return;
    }

    if (asset.status === 'COOLDOWN') {
        console.log(`Asset ${id} is in cooldown.`);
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
    let numValue = parseFloat(value);
    
    if (field === 'risk') {
      if (numValue < 0.25) numValue = 0.25;
      if (numValue > 1.00) numValue = 1.00;
    }
    if (field === 'maxTrades') {
        if (numValue < 1) numValue = 1;
    }

    setAssetData((prev) =>
      prev.map((asset) =>
        asset.id === id ? { ...asset, [field]: isNaN(numValue) ? "" : numValue } : asset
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
      status: 'OPERANDO',
      exposure: 0,
      exposurePercentageOfPairCap: 0,
      volume: 0,
    };
    const activeAssetsCount = assetData.filter(asset => asset.active).length;
    if (activeAssetsCount >= 4) {
        setPendingAssetId(newAsset.id);
        setAssetData(prev => [...prev, {...newAsset, active: false, status: 'PAUSADO'}]);
        setAssetLimitDialogOpen(true);
    } else {
        setAssetData(prev => [...prev, newAsset]);
    }
  };

  const handleDeleteAsset = (id: string) => {
    const asset = assetData.find((a) => a.id === id);
    if (!asset) return;

    setAssetToDeleteId(id);
    if (asset.exposure > 0) {
      setOpenPositionsWarningDialogOpen(true);
    } else {
      setDeleteAssetDialogOpen(true);
    }
  };

  const handleConfirmDeleteAsset = () => {
    if (assetToDeleteId) {
      setAssetData((prev) => prev.filter((asset) => asset.id !== assetToDeleteId));
    }
    setDeleteAssetDialogOpen(false);
    setAssetToDeleteId(null);
  };

  const handleCancelDeleteAsset = () => {
    setDeleteAssetDialogOpen(false);
    setAssetToDeleteId(null);
  };
  
  const handleConfirmClosePositions = () => {
    // Here you would typically call a service to close positions on the exchange.
    // For this mock, we will just proceed with deletion.
    console.log(`Closing positions and deleting asset ${assetToDeleteId}`);
    handleConfirmDeleteAsset();
    setOpenPositionsWarningDialogOpen(false);
  }

  const handleCancelClosePositions = () => {
    setOpenPositionsWarningDialogOpen(false);
    setAssetToDeleteId(null);
  }

  const handleDateChange = (newDate: DateRange | undefined) => {
    setDate(newDate);
    if (newDate?.from) {
      setGranularity("custom");
    }
  }

  const onGranularityChange = (value: string) => {
    setGranularity(value);
    if (value !== 'custom') {
        setDate(undefined); 
    } else {
        if (!date?.from) {
            const today = new Date();
            setDate({ from: today, to: today });
        }
    }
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
    deleteAssetDialogOpen,
    openPositionsWarningDialogOpen,
    setDialogOpen,
    setAssetLimitDialogOpen,
    setDeleteAssetDialogOpen,
    setOpenPositionsWarningDialogOpen,
    handlePauseToggle,
    onGranularityChange,
    handleDateChange,
    onSwitchChange: handleSwitchChange,
    onInputChange: handleInputChange,
    onAddAsset: handleAddAsset,
    onDeleteAsset: handleDeleteAsset,
    handleConfirmActivate,
    handleCancelActivate,
    handleConfirmAssetLimit,
    handleCancelAssetLimit,
    handleConfirmDeleteAsset,
    handleCancelDeleteAsset,
    handleConfirmClosePositions,
    handleCancelClosePositions,
    getPeriodLabel,
  };
}
