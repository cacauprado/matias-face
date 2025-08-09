
"use client";
import type { Dispatch, SetStateAction } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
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
import { useCurrency } from "@/hooks/use-currency";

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
  isCustomRange: boolean;
}

export function SystemStatusCard({
  isPaused,
  status,
  granularity,
  date,
  onPauseToggle,
  onGranularityChange,
  onDateChange,
  periodLabel,
  isCustomRange,
}: SystemStatusCardProps) {
  const { formatCurrency } = useCurrency();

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

  const pnlLabel = `P&L Total${periodLabel ? ` (${periodLabel})` : ''}`;
  const pfLabel = `Profit Factor${periodLabel ? ` (${periodLabel})` : ''}`;
  const successRateLabel = `Taxa de Sucesso${periodLabel ? ` (${periodLabel})` : ''}`;
  const totalTradesLabel = `Total de Trades${periodLabel ? ` (${periodLabel})` : ''}`;

  const metrics = [
    { label: pnlLabel, value: 1250.75, isCurrency: true, tooltip: "Lucro e Perda total, incluindo todas as taxas e slippage." },
    { label: pfLabel, value: 2.13, isCurrency: false, tooltip: "Lucro Bruto / Perda Bruta. Um valor > 1 indica lucro." },
    { label: successRateLabel, value: "68%", isCurrency: false, tooltip: "Win Rate = (Número de Trades Vencedores / Número Total de Trades) * 100" },
  ];
  
  const performance = {
      bestPair: { name: 'SOL/USDT', pnl: 289.50, percentage: 4.5 },
      worstPair: { name: 'ETH/USDT', pnl: -95.75, percentage: -1.2 },
      totalTrades: 152
  }

  const getHighlightColor = (pnl: number) => {
    if (pnl >= 5) {
        return 'text-success';
    }
    if (pnl < 0) {
        return 'text-destructive';
    }
    return 'text-foreground';
  };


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
                  metric.isCurrency && typeof metric.value === 'number'
                    ? metric.value >= 0 ? "text-success" : "text-destructive"
                    : ""
                }`}
              >
                {metric.isCurrency && typeof metric.value === 'number' ? (
                  <>
                    {metric.value >= 0 && '+'}
                    {formatCurrency(metric.value)}
                  </>
                ) : (
                  metric.value
                )}
              </p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-x-4 pt-2 text-sm">
           <div className="flex flex-col">
              <span className="text-primary font-body">Melhor resultado: {performance.bestPair.name}</span>
               <div className={cn("font-code", getHighlightColor(performance.bestPair.pnl))}>
                   {performance.bestPair.pnl >= 0 ? "+" : ""}{formatCurrency(performance.bestPair.pnl)} ({performance.bestPair.percentage.toFixed(2)}%)
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-primary font-body">Pior resultado: {performance.worstPair.name}</span>
              <div className={cn("font-code", getHighlightColor(performance.worstPair.pnl))}>
                  {formatCurrency(performance.worstPair.pnl)} ({performance.worstPair.percentage.toFixed(2)}%)
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-muted-foreground font-body">{totalTradesLabel}</span>
              <div className="font-bold text-foreground font-code">
                  {performance.totalTrades}
              </div>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-center gap-2">
          <Tabs value={granularity} onValueChange={onGranularityChange} className="w-full flex justify-center">
            <TabsList>
                <TabsTrigger value="12h">12h</TabsTrigger>
                <TabsTrigger value="24h">24h</TabsTrigger>
                <TabsTrigger value="7d">7d</TabsTrigger>
                <TabsTrigger value="15d">15d</TabsTrigger>
                <Popover>
                    <PopoverTrigger asChild>
                         <Button
                            id="date"
                            variant={"ghost"}
                            className={cn(
                            "w-auto justify-start text-left font-normal h-9 rounded-md px-3 data-[state=open]:bg-accent",
                            !date && "text-muted-foreground",
                            granularity === 'custom' && 'bg-accent text-accent-foreground shadow-sm'
                            )}
                        >
                            <CalendarIcon className="h-4 w-4" />
                            <span className="sr-only">Personalizado</span>
                        </Button>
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
          {isCustomRange && date?.from && (
             <div className="flex justify-center mt-2">
                 <Badge variant="outline" className="text-sm font-medium">
                     {format(date.from, "dd MMM, yyyy", { locale: ptBR })} — {date.to ? format(date.to, "dd MMM, yyyy", { locale: ptBR }) : '...'}
                 </Badge>
             </div>
         )}
      </CardFooter>
    </Card>
  );
}
