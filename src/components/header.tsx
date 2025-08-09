
"use client";

import { Power, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { useConfigStatus } from "@/hooks/use-config-status";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrency } from "@/hooks/use-currency";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";

export function Header() {
  const { appliedAt, lastUpdated, isConnected, localTimeSuffix } = useConfigStatus();
  const { currency, setCurrency } = useCurrency();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-full items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-4">
          <Logo className="h-6 w-auto text-primary" />
          <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
            {appliedAt ? (
              <>
                <span>{appliedAt.split('•')[0]}</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground"></span>
                <span>{appliedAt.split('•')[1]}</span>
              </>
            ) : (
                <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-24" />
                </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <Circle className={`h-2.5 w-2.5 transition-colors ${isConnected ? 'fill-success' : 'fill-muted'}`} />
                <span>Última atualização: {lastUpdated} ({localTimeSuffix})</span>
            </div>
          <Tabs value={currency} onValueChange={(value) => setCurrency(value as 'USDT' | 'BRL')} className="w-auto">
            <TabsList className="h-8">
                <TabsTrigger value="USDT" className="text-xs px-2 h-6">USDT</TabsTrigger>
                <TabsTrigger value="BRL" className="text-xs px-2 h-6">BRL</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="ghost" size="icon">
            <Power className="h-5 w-5" />
            <span className="sr-only">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
