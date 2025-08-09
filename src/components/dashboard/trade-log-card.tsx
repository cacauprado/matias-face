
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SetupDetailsDialog } from "./setup-details-dialog";
import type { Trade } from "@/types/trade";
import { useCurrency } from "@/hooks/use-currency";

const tradeLog: Trade[] = [
    { id: 1, time: '2023-10-27 14:30:15', pair: 'BTC/USDT', side: 'Compra', entryPrice: 34100.50, result: 150.25, setup: 'Reversão', setupDetails: { "setup_name": "Reversão", "rsi_cross_level": 30, "atr_stop_multiplier": 1.5, "volume_ratio_min": 1.1, "risk_per_trade_pct": 0.75 } },
    { id: 2, time: '2023-10-27 14:25:10', pair: 'ETH/USDT', side: 'Venda', entryPrice: 1780.20, result: -35.50, setup: 'Continuidade', setupDetails: { "setup_name": "Continuidade", "ema_fast_period": 12, "ema_slow_period": 26, "macd_signal_period": 9, "risk_per_trade_pct": 1.0 } },
    { id: 3, time: '2023-10-27 14:22:05', pair: 'SOL/USDT', side: 'Compra', entryPrice: 32.50, result: 88.00, setup: 'Reversão', setupDetails: { "setup_name": "Reversão", "rsi_cross_level": 28, "atr_stop_multiplier": 1.6, "volume_ratio_min": 1.2, "risk_per_trade_pct": 0.80 } },
    { id: 4, time: '2023-10-27 14:18:45', pair: 'BTC/USDT', side: 'Compra', entryPrice: 34050.00, result: 55.75, setup: 'Scalping', setupDetails: { "setup_name": "Scalping", "tick_target": 50, "tick_stop": 25, "risk_per_trade_pct": 0.5 } },
    { id: 5, time: '2023-10-27 14:15:30', pair: 'ADA/USDT', side: 'Venda', entryPrice: 0.295, result: 12.70, setup: 'Continuidade', setupDetails: { "setup_name": "Continuidade", "ema_fast_period": 10, "ema_slow_period": 21, "macd_signal_period": 9, "risk_per_trade_pct": 0.9 } },
    { id: 6, time: '2023-10-27 14:10:00', pair: 'ETH/USDT', side: 'Compra', entryPrice: 1775.00, result: -15.00, setup: 'Reversão', setupDetails: { "setup_name": "Reversão", "rsi_cross_level": 30, "atr_stop_multiplier": 1.5, "volume_ratio_min": 1.1, "risk_per_trade_pct": 0.75 } },
    { id: 7, time: '2023-10-27 14:05:55', pair: 'BTC/USDT', side: 'Venda', entryPrice: 34200.00, result: 200.50, setup: 'Reversão', setupDetails: { "setup_name": "Reversão", "rsi_cross_level": 70, "atr_stop_multiplier": 1.5, "volume_ratio_min": 1.1, "risk_per_trade_pct": 0.75 } },
    { id: 8, time: '2023-10-27 14:01:20', pair: 'SOL/USDT', side: 'Compra', entryPrice: 32.80, result: -5.60, setup: 'Scalping', setupDetails: { "setup_name": "Scalping", "tick_target": 40, "tick_stop": 30, "risk_per_trade_pct": 0.6 } },
    { id: 9, time: '2023-10-27 13:58:10', pair: 'LINK/USDT', side: 'Compra', entryPrice: 11.20, result: 22.40, setup: 'Continuidade', setupDetails: { "setup_name": "Continuidade", "ema_fast_period": 12, "ema_slow_period": 26, "macd_signal_period": 9, "risk_per_trade_pct": 1.0 } },
    { id: 10, time: '2023-10-27 13:55:00', pair: 'BTC/USDT', side: 'Compra', entryPrice: 34150.25, result: 45.00, setup: 'Reversão', setupDetails: { "setup_name": "Reversão", "rsi_cross_level": 30, "atr_stop_multiplier": 1.5, "volume_ratio_min": 1.1, "risk_per_trade_pct": 0.75 } },
    { id: 11, time: '2023-10-27 13:50:45', pair: 'ETH/USDT', side: 'Venda', entryPrice: 1785.50, result: 50.10, setup: 'Reversão', setupDetails: { "setup_name": "Reversão", "rsi_cross_level": 68, "atr_stop_multiplier": 1.5, "volume_ratio_min": 1.0, "risk_per_trade_pct": 0.9 } },
    { id: 12, time: '2023-10-27 13:45:30', pair: 'MATIC/USDT', side: 'Compra', entryPrice: 0.65, result: -2.30, setup: 'Continuidade', setupDetails: { "setup_name": "Continuidade", "ema_fast_period": 10, "ema_slow_period": 20, "macd_signal_period": 8, "risk_per_trade_pct": 1.0 } },
];


export function TradeLogCard() {
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const { formatCurrency } = useCurrency();

  const handleOpenDialog = (trade: Trade) => {
    setSelectedTrade(trade);
  };

  const handleCloseDialog = () => {
    setSelectedTrade(null);
  };

  return (
    <>
    <Card className="col-span-1 md:col-span-4">
      <CardHeader>
        <CardTitle>Log de Trades Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          <Table>
            <TableHeader className="sticky top-0 bg-card z-10">
              <TableRow>
                <TableHead>Horário (UTC)</TableHead>
                <TableHead>Par</TableHead>
                <TableHead>Lado</TableHead>
                <TableHead className="text-right">Preço Entrada</TableHead>
                <TableHead className="text-right">Resultado</TableHead>
                <TableHead className="text-center">Setup</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tradeLog.map((trade) => (
                <TableRow key={trade.id}>
                  <TableCell className="font-code text-muted-foreground">
                    {trade.time} (UTC)
                  </TableCell>
                  <TableCell className="font-medium font-code">{trade.pair}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`font-semibold ${
                        trade.side === "Compra"
                          ? "border-success text-success"
                          : "border-destructive text-destructive"
                      }`}
                    >
                      {trade.side}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-code">
                    {formatCurrency(trade.entryPrice, { maximumFractionDigits: 4 })}
                  </TableCell>
                  <TableCell
                    className={`text-right font-code ${
                      trade.result >= 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {trade.result >= 0 ? "+" : ""}{formatCurrency(trade.result)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="link" className="font-code p-0 h-auto" onClick={() => handleOpenDialog(trade)}>
                        {trade.setup}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
    <SetupDetailsDialog 
        isOpen={!!selectedTrade}
        onClose={handleCloseDialog}
        trade={selectedTrade}
    />
    </>
  );
}
