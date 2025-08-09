"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { addDays, format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";

type Status = "OPERANDO" | "PAUSADO - DDL" | "PAUSADO - MANUALMENTE" | "ERRO" | "PARANDO...";

export function SystemStatusCard() {
  const [isPaused, setIsPaused] = useState(false);
  const [status, setStatus] = useState<Status>("OPERANDO");
  const [granularity, setGranularity] = useState("24h");
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  });

  useEffect(() => {
    if (isPaused && status !== "PAUSADO - MANUALMENTE") {
      setStatus("PARANDO...");
      const timer = setTimeout(() => {
        setStatus("PAUSADO - MANUALMENTE");
      }, 1500); // Simula o tempo para parar
      return () => clearTimeout(timer);
    } else if (!isPaused && status !== "OPERANDO") {
      setStatus("OPERANDO");
    }
  }, [isPaused]);

  const getStatusVariant = (
    status: Status
  ): "default" | "destructive" | "secondary" => {
    switch (status) {
      case "OPERANDO":
        return "default";
      case "ERRO":
      case "PARANDO...":
        return "destructive";
      case "PAUSADO - DDL":
      case "PAUSADO - MANUALMENTE":
        return "secondary";
    }
  };

  const getStatusColorClass = (status: Status) => {
    switch (status) {
      case "PAUSADO - DDL":
        return "bg-orange-500 text-black hover:bg-orange-500/80";
      default:
        return "";
    }
  };

  const metrics = [
    { label: `P&L Total (${granularity})`, value: "+$1,250.75", isPositive: true },
    { label: "Profit Factor (7d)", value: "2.13", isPositive: null },
    { label: "Taxa de Sucesso (7d)", value: "68%", isPositive: null },
  ];

  const handlePauseToggle = (checked: boolean) => {
    setIsPaused(checked);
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
              onCheckedChange={handlePauseToggle}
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
              <p className="text-sm text-muted-foreground">{metric.label}</p>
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
      </CardContent>
      <CardFooter className="flex-wrap gap-2 justify-center">
        <Tabs value={granularity} onValueChange={setGranularity} className="flex-shrink-0">
          <TabsList>
            <TabsTrigger value="12h">12h</TabsTrigger>
            <TabsTrigger value="24h">24h</TabsTrigger>
            <TabsTrigger value="7d">7d</TabsTrigger>
            <TabsTrigger value="15d">15d</TabsTrigger>
          </TabsList>
        </Tabs>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant={"outline"}
              className={`w-[260px] justify-start text-left font-normal ${
                !date && "text-muted-foreground"
              }`}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date?.from ? (
                date.to ? (
                  <>
                    {format(date.from, "LLL dd, y")} -{" "}
                    {format(date.to, "LLL dd, y")}
                  </>
                ) : (
                  format(date.from, "LLL dd, y")
                )
              ) : (
                <span>Personalizado</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={setDate}
              numberOfMonths={2}
              disabled={(day) =>
                (date?.from && !date.to && addDays(date.from, 180) < day) ||
                (date?.from && !date.to && addDays(day, -180) > date.from) || false
              }
            />
          </PopoverContent>
        </Popover>
      </CardFooter>
    </Card>
  );
}
