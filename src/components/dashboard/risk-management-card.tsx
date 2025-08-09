import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";

const riskData = {
  dailyDrawdown: { current: 2.1, max: 4.0 },
  monthlyDrawdown: { current: 5.5, max: 12.0 },
  totalExposure: "$15,430.00",
  openPositions: { current: 2, max: 3 },
};

export function RiskManagementCard() {
  const dailyProgress = (riskData.dailyDrawdown.current / riskData.dailyDrawdown.max) * 100;
  const monthlyProgress = (riskData.monthlyDrawdown.current / riskData.monthlyDrawdown.max) * 100;

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Gerenciador de Risco Global</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-2">
        <div>
          <div className="flex justify-between items-end mb-1">
            <Label htmlFor="dd-daily">Drawdown Diário</Label>
            <span className="text-sm font-code text-muted-foreground">
              {riskData.dailyDrawdown.current.toFixed(1)}% /{" "}
              {riskData.dailyDrawdown.max.toFixed(1)}%
            </span>
          </div>
          <Progress id="dd-daily" value={dailyProgress} />
        </div>
        <div>
          <div className="flex justify-between items-end mb-1">
            <Label htmlFor="dd-monthly">Drawdown Mensal</Label>
            <span className="text-sm font-code text-muted-foreground">
              {riskData.monthlyDrawdown.current.toFixed(1)}% /{" "}
              {riskData.monthlyDrawdown.max.toFixed(1)}%
            </span>
          </div>
          <Progress id="dd-monthly" value={monthlyProgress} />
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="flex flex-col">
            <p className="text-sm text-muted-foreground">Exposição Total Atual</p>
            <p className="font-headline text-2xl font-bold">
              {riskData.totalExposure}
            </p>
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
