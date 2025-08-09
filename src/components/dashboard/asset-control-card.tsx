
"use client";
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AddAssetDialog } from "./add-asset-dialog";

interface Asset {
  id: string;
  pair: string;
  pl24h: number;
  tradesToday: number;
  active: boolean;
  risk: number;
  maxTrades: number;
}

interface AssetControlCardProps {
  assetData: Asset[];
  periodLabel: string;
  onSwitchChange: (id: string, checked: boolean) => void;
  onInputChange: (id: string, field: "risk" | "maxTrades", value: string) => void;
  onAddAsset: (pair: string) => void;
}

export function AssetControlCard({ assetData, periodLabel, onSwitchChange, onInputChange, onAddAsset }: AssetControlCardProps) {
  const [isAddAssetDialogOpen, setIsAddAssetDialogOpen] = useState(false);

  const handleAddAssetClick = () => {
    setIsAddAssetDialogOpen(true);
  };
  
  const handleDialogClose = () => {
    setIsAddAssetDialogOpen(false);
  }

  const handleAddAssetAndCloseDialog = (pair: string) => {
    if(!assetData.find(asset => asset.id === pair)){
        onAddAsset(pair);
    }
    setIsAddAssetDialogOpen(false);
  }

  return (
    <>
    <Card className="col-span-1 md:col-span-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Controle de Ativos</CardTitle>
        <Button size="sm" onClick={handleAddAssetClick}>
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Par
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Par</TableHead>
                <TableHead className="text-right">P&L ({periodLabel})</TableHead>
                <TableHead className="text-center">Trades ({periodLabel})</TableHead>
                <TableHead className="text-center">Ativar/Pausar</TableHead>
                <TableHead>Risco por Trade (%)</TableHead>
                <TableHead>Máximo de Trades/Dia</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assetData.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium font-code">{asset.pair}</TableCell>
                  <TableCell
                    className={`text-right font-code ${
                      asset.pl24h >= 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {asset.pl24h >= 0 ? "+" : ""}${asset.pl24h.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center font-code">
                    {asset.tradesToday}
                  </TableCell>
                  <TableCell className="flex justify-center">
                    <Switch
                      checked={asset.active}
                      onCheckedChange={(checked) => onSwitchChange(asset.id, checked)}
                      aria-label={`Ativar/Pausar ${asset.pair}`}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={asset.risk}
                      onChange={(e) => onInputChange(asset.id, "risk", e.target.value)}
                      className="w-24 font-code bg-background/50"
                      step="0.1"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={asset.maxTrades}
                      onChange={(e) =>
                        onInputChange(asset.id, "maxTrades", e.target.value)
                      }
                      className="w-24 font-code bg-background/50"
                      step="1"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
    <AddAssetDialog 
        isOpen={isAddAssetDialogOpen}
        onClose={handleDialogClose}
        onAddAsset={handleAddAssetAndCloseDialog}
        existingPairs={assetData.map(a => a.pair)}
    />
    </>
  );
}
