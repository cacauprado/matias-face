"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface AddAssetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAsset: (pair: string) => void;
  existingPairs: string[];
}

export function AddAssetDialog({ isOpen, onClose, onAddAsset, existingPairs }: AddAssetDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [availablePairs, setAvailablePairs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setError(null);
      fetch("/api/trading-pairs")
        .then((res) => {
            if(!res.ok){
                throw new Error("Falha ao buscar pares. Tente novamente.");
            }
            return res.json()
        })
        .then((data) => {
          setAvailablePairs(data);
        })
        .catch((err) => {
            setError(err.message);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen]);

  const filteredPairs = useMemo(() => {
    return availablePairs.filter(
      (pair) =>
        pair.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !existingPairs.includes(pair)
    );
  }, [searchQuery, availablePairs, existingPairs]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Par de Ativos</DialogTitle>
          <DialogDescription>
            Pesquise e selecione um par de ativos para adicionar ao seu painel.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Input
            id="search-pair"
            placeholder="Pesquisar por BTC/USDT..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <ScrollArea className="h-60 w-full rounded-md border">
            <div className="p-4">
              {isLoading ? (
                <div className="flex justify-center items-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : error ? (
                <div className="flex justify-center items-center h-full text-destructive">
                    {error}
                </div>
              ) : filteredPairs.length > 0 ? (
                filteredPairs.map((pair) => (
                  <div
                    key={pair}
                    className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-md cursor-pointer"
                    onClick={() => onAddAsset(pair)}
                  >
                    <span className="font-medium font-code">{pair}</span>
                    <Button variant="outline" size="sm">Adicionar</Button>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground">
                  Nenhum par encontrado.
                </p>
              )}
            </div>
          </ScrollArea>
        </div>
        <DialogFooter>
            <Button variant="ghost" onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
