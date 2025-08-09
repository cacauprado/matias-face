
"use client";
import type { Dispatch, SetStateAction } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, HelpCircle } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Status = "OPERANDO" | "PAUSADO - DDL" | "PAUSADO - MANUALMENTE" | "ERRO" | "PARANDO...";

interface SystemStatusCardProps {
  isPaused: boolean;
  status: Status;
  granularity: string;
  date: DateRange | undefined;
  onPauseToggle: (checked: boolean) => void;
  onGranularityChange: (value: string) => void;
  onDateChange: Dispatch<SetStateAction<DateRange | undefined>>;
  periodLabel: string;
}

export function SystemStatusCard({
  isPaused,
  status,
  granularity,
  date,
  onPauseToggle,
  onGranularityChange,
  onDateChange,
  periodLabel
}: SystemStatusCardProps) {
  
  const getStatusVariant = (
    status: Status
  ): "default" | "destructive" | "secondary" => {
    switch (status) {
      case "OPERANDO":
        return "default";
      case "ERRO":
        return "destructive";
      case "PARANDO...":
        return "destructive";
      case "PAUSADO - DDL":
      case "PAUSADO - MANUALMENTE":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const getStatusColorClass = (status: Status) => {
    switch (status) {
      case "PAUSADO - DDL":
        return "bg-orange-500 text-black hover:bg-orange-500/80";
      case "PAUSADO - MANUALMENTE":
        return "bg-muted text-muted-foreground hover:bg-muted/80";
      default:
        return "";
    }
  };

  const metrics = [
    { label: `P&L Total (${periodLabel})`, value: "+$1,250.75", isPositive: true, tooltip: "Lucro e Perda total, incluindo todas as taxas e slippage." },
    { label: `Profit Factor (${periodLabel})`, value: "2.13", isPositive: null, tooltip: "PF = Lucro Bruto / Prejuízo Bruto. Um valor > 1 indica lucro." },
    { label: `Taxa de Sucesso (${periodLabel})`, value: "68%", isPositive: null, tooltip: "Win Rate = (Número de Trades Vencedores / Número Total de Trades) * 100" },
  ];
  
  const performance = {
      bestPair: { name: 'SOL/USDT', pnl: 289.50, percentage: 4.5 },
      worstPair: { name: 'ETH/USDT', pnl: -95.75, percentage: -1.2 },
      totalTrades: 152
  }

  return (
    <Card className="col-span-1 md:col-span-2 flex flex-col">
      <CardHeader>
        <CardTitle>Status Geral do Sistema</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 flex-grow">
        <div className="flex items-center justify-between">
          <Badge
            variant={getStatusVariant(status)}
            className={`text-base font-bold py-1 px-3 ${getStatusColorClass(
              status
            )}`}
          >
            {status}
          </Badge>
          <div className="flex items-center space-x-2">
            <Switch
              id="kill-switch"
              checked={isPaused}
              onCheckedChange={onPauseToggle}
              aria-label="Pausar todas as operações"
            />
            <Label htmlFor="kill-switch" className="text-muted-foreground">
              {isPaused ? "Retomar Operações" : "Pausar Operações"}
            </Label>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <div className="text-sm text-muted-foreground flex items-center justify-center gap-1.5">
                {metric.label}
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{metric.tooltip}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
              </div>
              <p
                className={`font-headline text-3xl font-bold ${
                  metric.isPositive === true
                    ? "text-success"
                    : metric.isPositive === false
                    ? "text-destructive"
                    : ""
                }`}
              >
                {metric.value}
              </p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-muted-foreground pt-2">
            <div className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
                <span className="col-span-2">Melhor par: <span className="font-bold text-primary font-code">{performance.bestPair.name}</span></span>
                <span className="col-span-2 text-right font-bold text-success font-code">
                    +${performance.bestPair.pnl.toFixed(2)} (+{performance.bestPair.percentage.toFixed(1)}%)
                </span>
            </div>
             <div className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
                <span className="col-span-2">Pior par: <span className="font-bold text-secondary-foreground font-code">{performance.worstPair.name}</span></span>
                 <span className="col-span-2 text-right font-bold text-secondary-foreground font-code">
                    ${performance.worstPair.pnl.toFixed(2)} ({performance.worstPair.percentage.toFixed(1)}%)
                </span>
            </div>
             <div className="col-span-2 flex justify-end items-center pt-1">
                 <span>Total de Trades: <span className="font-bold font-code">{performance.totalTrades}</span></span>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex-wrap gap-2 justify-center">
          <Tabs value={granularity} onValueChange={onGranularityChange}>
            <TabsList>
                <TabsTrigger value="12h">12h</TabsTrigger>
                <TabsTrigger value="24h">24h</TabsTrigger>
                <TabsTrigger value="7d">7d</TabsTrigger>
                <TabsTrigger value="15d">15d</TabsTrigger>
                <Popover>
                    <PopoverTrigger asChild>
                        <TabsTrigger value="custom" className={cn(granularity === 'custom' && 'bg-background text-foreground shadow-sm')}>
                            <CalendarIcon className="h-4 w-4" />
                            <span className="sr-only">Personalizado</span>
                        </TabsTrigger>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={date?.from}
                        selected={date}
                        onSelect={onDateChange}
                        numberOfMonths={2}
                        disabled={(day) => day > new Date()}
                        />
                    </PopoverContent>
                </Popover>
            </TabsList>
          </Tabs>
      </CardFooter>
    </Card>
  );
}
