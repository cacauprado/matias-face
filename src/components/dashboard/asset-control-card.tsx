"use client";
import React from "react";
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

export function AssetControlCard() {
  const [assetData, setAssetData] = React.useState(initialAssets);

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
    <Card className="col-span-1 md:col-span-4">
      <CardHeader>
        <CardTitle>Controle de Ativos</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Par</TableHead>
                <TableHead className="text-right">P&L (24h)</TableHead>
                <TableHead className="text-center">Trades Hoje</TableHead>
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
                      onCheckedChange={(checked) => handleSwitchChange(asset.id, checked)}
                      aria-label={`Ativar/Pausar ${asset.pair}`}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={asset.risk}
                      onChange={(e) => handleInputChange(asset.id, "risk", e.target.value)}
                      className="w-24 font-code bg-background/50"
                      step="0.1"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={asset.maxTrades}
                      onChange={(e) =>
                        handleInputChange(asset.id, "maxTrades", e.target.value)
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
  );
}
