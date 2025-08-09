
"use client";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableHeader,
  TableHead,
} from "@/components/ui/table";
import type { Trade } from "@/types/trade";
import { useCurrency } from "@/hooks/use-currency";

interface SetupDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  trade: Trade | null;
}

export function SetupDetailsDialog({
  isOpen,
  onClose,
  trade,
}: SetupDetailsDialogProps) {
  const { formatCurrency } = useCurrency();
  if (!trade) return null;

  const { setupDetails, pair, time, side, result } = trade;
  const parameters = Object.entries(setupDetails).filter(
    ([key]) => key !== "setup_name"
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline">
            Detalhes do Trade: {trade.setup}
          </DialogTitle>
          <DialogDescription>
            Snapshot dos parâmetros exatos no momento da execução do trade.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex flex-col">
                <span className="text-muted-foreground">Par</span>
                <span className="font-bold font-code">{pair}</span>
            </div>
            <div className="flex flex-col">
                <span className="text-muted-foreground">Horário (UTC)</span>
                <span className="font-code">{time}</span>
            </div>
             <div className="flex flex-col">
                <span className="text-muted-foreground">Lado</span>
                <Badge
                    variant="outline"
                    className={`w-fit font-semibold ${
                    side === "Compra"
                        ? "border-success text-success"
                        : "border-destructive text-destructive"
                    }`}
                >
                    {side}
                </Badge>
            </div>
             <div className="flex flex-col">
                <span className="text-muted-foreground">Resultado</span>
                 <span
                    className={`font-bold font-code ${
                    result >= 0 ? "text-success" : "text-destructive"
                    }`}
                >
                    {result >= 0 ? "+" : ""}{formatCurrency(result)}
                </span>
            </div>
        </div>

        <div>
          <h4 className="mb-2 font-semibold text-muted-foreground">Parâmetros do Setup</h4>
          <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Parâmetro</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                </TableHeader>
              <TableBody>
                {parameters.map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell className="font-medium text-white/90">{key.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="text-right font-code">
                      {String(value)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
