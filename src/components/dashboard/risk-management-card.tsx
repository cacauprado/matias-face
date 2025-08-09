
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle, Circle } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";

const riskData = {
  dailyDrawdown: { current: 3.5, max: 4.0 }, // 87.5%
  monthlyDrawdown: { current: 8.5, max: 12.0 }, // ~70.8%
  totalExposure: { value: 15430.00, percentage: 38, limitPercentage: 40 },
  openPositions: { current: 2, max: 3 },
  mlStatus: "Ativo",
  consecutiveLosses: { current: 1, max: 3 }
};

export function RiskManagementCard() {
  const { formatCurrency } = useCurrency();
  const dailyProgress = (riskData.dailyDrawdown.current / riskData.dailyDrawdown.max) * 100;
  const monthlyProgress = (riskData.monthlyDrawdown.current / riskData.monthlyDrawdown.max) * 100;

  const getProgressColorClass = (progress: number) => {
    if (progress >= 85) {
      return "bg-destructive";
    }
    if (progress >= 70) {
      return "bg-yellow-500";
    }
    return "bg-primary";
  };

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Gerenciador de Risco Global</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-2">
        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status do ML</span>
                <Badge variant={riskData.mlStatus === "Ativo" ? "default" : "secondary"}>{riskData.mlStatus}</Badge>
            </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Perdas Consecutivas</span>
                    <div className="flex items-center gap-1">
                        {Array.from({ length: riskData.consecutiveLosses.max }).map((_, i) => (
                        <Circle key={i} className={`h-3 w-3 ${i < riskData.consecutiveLosses.current ? 'fill-destructive text-destructive' : 'fill-muted/30 text-muted/30'}`} />
                        ))}
                    </div>
                </div>
                <span className="text-sm font-code">
                    {riskData.consecutiveLosses.current}/{riskData.consecutiveLosses.max}
                    <span className="text-muted-foreground"> (cooldown em {riskData.consecutiveLosses.max})</span>
                </span>
            </div>
        </div>
        <div>
          <div className="flex justify-between items-end mb-1">
            <Label htmlFor="dd-daily" className="flex items-center gap-1.5">
              Perda Diária (DDL)
              <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Drawdown Diário Limite: Redução máxima de capital permitida em um único dia.</p>
                    </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <span className="text-sm font-code text-muted-foreground">
              {riskData.dailyDrawdown.current.toFixed(2)}% /{" "}
              {riskData.dailyDrawdown.max.toFixed(2)}%
            </span>
          </div>
          <Progress id="dd-daily" value={dailyProgress} indicatorClassName={getProgressColorClass(dailyProgress)} />
        </div>
        <div>
          <div className="flex justify-between items-end mb-1">
            <Label htmlFor="dd-monthly" className="flex items-center gap-1.5">
                Drawdown Mensal
                <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Drawdown Mensal: Redução máxima de capital permitida em um único mês.</p>
                    </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <span className="text-sm font-code text-muted-foreground">
              {riskData.monthlyDrawdown.current.toFixed(2)}% /{" "}
              {riskData.monthlyDrawdown.max.toFixed(2)}%
            </span>
          </div>
          <Progress id="dd-monthly" value={monthlyProgress} indicatorClassName={getProgressColorClass(monthlyProgress)} />
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="flex flex-col">
            <div className="text-sm text-muted-foreground flex items-center gap-1.5">
                Exposição Total Atual
                 <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Posições abertas + reservas de ordens / Patrimônio.</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
              </div>
            <div className="flex items-baseline gap-2">
                <p className="font-headline text-2xl font-bold">
                {formatCurrency(riskData.totalExposure.value)}
                </p>
                <span className="text-sm text-muted-foreground font-code">
                    ({riskData.totalExposure.percentage}%) • Limite: {riskData.totalExposure.limitPercentage}%
                </span>
            </div>
          </div>
          <div className="flex flex-col">
            <p className="text-sm text-muted-foreground">Posições Abertas</p>
            <p className="font-headline text-2xl font-bold">
              <span className="font-code">{riskData.openPositions.current}</span>
              <span className="text-muted-foreground">
                {" "}
                / {riskData.openPositions.max}
              </span>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
