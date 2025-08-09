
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
import { Plus, Trash2 } from "lucide-react";
import { AddAssetDialog } from "./add-asset-dialog";
import type { Asset } from "@/hooks/use-dashboard-state";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { useCurrency } from "@/hooks/use-currency";

interface AssetControlCardProps {
  assetData: Asset[];
  onSwitchChange: (id: string, checked: boolean) => void;
  onInputChange: (id: string, field: "risk" | "maxTrades", value: string) => void;
  onAddAsset: (pair: string) => void;
  onDeleteAsset: (id: string) => void;
  periodLabel: string;
}

export function AssetControlCard({ assetData, onSwitchChange, onInputChange, onAddAsset, onDeleteAsset, periodLabel }: AssetControlCardProps) {
  const [isAddAssetDialogOpen, setIsAddAssetDialogOpen] = useState(false);
  const { formatCurrency } = useCurrency();

  const handleAddAssetClick = () => {
    setIsAddAssetDialogOpen(true);
  };
  
  const handleDialogClose = () => {
    setIsAddAssetDialogOpen(false);
  }

  const handleAddAssetAndCloseDialog = (pair: string) => {
    if(!assetData.find(asset => asset.pair === pair)){
        onAddAsset(pair);
    }
    setIsAddAssetDialogOpen(false);
  }

  const getStatusBadgeVariant = (status: Asset['status']): 'default' | 'secondary' | 'destructive' => {
    switch (status) {
      case 'OPERANDO':
        return 'default';
      case 'PAUSADO':
        return 'secondary';
      case 'COOLDOWN':
        return 'destructive';
      default:
        return 'secondary';
    }
  }

  const plHeader = `P&L${periodLabel ? ` (${periodLabel})` : ''}`;
  const tradesHeader = `Trades${periodLabel ? ` (${periodLabel})` : ''}`;
  
  const renderStatus = (asset: Asset) => {
    const badge = (
        <Badge variant={getStatusBadgeVariant(asset.status)}>
            {asset.status}
            {asset.status === 'COOLDOWN' && asset.cooldownTime ? ` (${asset.cooldownTime}s)` : ''}
        </Badge>
    );

    if (asset.status === 'COOLDOWN' && asset.cooldownEndDate) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{badge}</TooltipTrigger>
            <TooltipContent>
              <p className="font-semibold">{asset.cooldownReason}</p>
              <p className="text-muted-foreground">
                Bloqueado até {format(asset.cooldownEndDate, "dd/MM/yyyy 'às' HH:mm:ss")} (UTC)
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    
    return badge;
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
                <TableHead className="text-center">Par</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">{plHeader}</TableHead>
                <TableHead className="text-center">{tradesHeader}</TableHead>
                <TableHead className="text-center">Ativar/Pausar</TableHead>
                <TableHead className="text-center">Risco por Trade (%)</TableHead>
                <TableHead className="text-center">Máximo de Trades/Dia</TableHead>
                <TableHead className="text-center">Exposição Atual</TableHead>
                <TableHead className="text-center">Volume (24h)</TableHead>
                <TableHead className="text-center">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assetData.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium font-code">{asset.pair}</TableCell>
                  <TableCell>
                    {renderStatus(asset)}
                  </TableCell>
                  <TableCell
                    className={`text-center font-code ${
                      asset.pl24h >= 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {asset.pl24h >= 0 ? "+" : ""}{formatCurrency(asset.pl24h, { compact: true })}
                  </TableCell>
                  <TableCell className="text-center font-code">
                    {asset.tradesToday}
                  </TableCell>
                  <TableCell className="flex justify-center">
                    <Switch
                      checked={asset.active}
                      onCheckedChange={(checked) => onSwitchChange(asset.id, checked)}
                      disabled={asset.status === 'COOLDOWN'}
                      aria-label={`Ativar/Pausar ${asset.pair}`}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={asset.risk}
                      onChange={(e) => onInputChange(asset.id, "risk", e.target.value)}
                      className="w-20 font-code bg-background/50"
                      step="0.25"
                      min="0.25"
                      max="1.00"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={asset.maxTrades}
                      onChange={(e) =>
                        onInputChange(asset.id, "maxTrades", e.target.value)
                      }
                      className="w-20 font-code bg-background/50"
                      step="1"
                      min="1"
                    />
                  </TableCell>
                   <TableCell className="text-right font-code">
                     <div className="flex flex-col items-end">
                       <span>{formatCurrency(asset.exposure)}</span>
                       {asset.exposure > 0 && <span className="text-xs text-muted-foreground">({asset.exposurePercentageOfPairCap}% do cap/par)</span>}
                     </div>
                   </TableCell>
                  <TableCell className="text-right font-code">{formatCurrency(asset.volume)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteAsset(asset.id)}
                      aria-label={`Excluir ${asset.pair}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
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
