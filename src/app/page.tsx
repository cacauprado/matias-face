
"use client";
import React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Header } from "@/components/header";
import { SystemStatusCard } from "@/components/dashboard/system-status-card";
import { RiskManagementCard } from "@/components/dashboard/risk-management-card";
import { AssetControlCard } from "@/components/dashboard/asset-control-card";
import { TradeLogCard } from "@/components/dashboard/trade-log-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useDashboardState } from "@/hooks/use-dashboard-state";

export default function Home() {
  const {
    isPaused,
    status,
    pauseReason,
    granularity,
    date,
    assetData,
    dialogOpen,
    assetLimitDialogOpen,
    deleteAssetDialogOpen,
    openPositionsWarningDialogOpen,
    setDialogOpen,
    setAssetLimitDialogOpen,
    setDeleteAssetDialogOpen,
    setOpenPositionsWarningDialogOpen,
    handlePauseToggle,
    onGranularityChange,
    handleDateChange,
    onSwitchChange,
    onInputChange,
    onAddAsset,
    onDeleteAsset,
    handleConfirmActivate,
    handleCancelActivate,
    handleConfirmAssetLimit,
    handleCancelAssetLimit,
    handleConfirmDeleteAsset,
    handleCancelDeleteAsset,
    handleConfirmClosePositions,
    handleCancelClosePositions,
    getPeriodLabel,
  } = useDashboardState();
  
  const periodLabel = getPeriodLabel();
  const isCustomRange = granularity === 'custom' && date?.from && date.to;

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-8">
          <div className="md:col-span-2 flex flex-col gap-2">
            <SystemStatusCard
              isPaused={isPaused}
              status={status}
              granularity={granularity}
              date={date}
              onPauseToggle={handlePauseToggle}
              onGranularityChange={onGranularityChange}
              onDateChange={handleDateChange}
              periodLabel={periodLabel}
            />
            {isCustomRange && (
                <div className="flex justify-center -mt-4">
                    <Badge variant="outline" className="text-sm font-medium">
                        {format(date.from!, "dd MMM, yyyy", { locale: ptBR })} — {format(date.to!, "dd MMM, yyyy", { locale: ptBR })}
                    </Badge>
                </div>
            )}
          </div>
          <RiskManagementCard />
          <AssetControlCard 
            assetData={assetData}
            onSwitchChange={onSwitchChange}
            onInputChange={onInputChange}
            onAddAsset={onAddAsset}
            onDeleteAsset={onDeleteAsset}
            periodLabel={periodLabel}
          />
          <TradeLogCard />
        </div>
      </main>
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Ativação</AlertDialogTitle>
            <AlertDialogDescription>
              Todas as atividades foram pausadas por: "{pauseReason}". Deseja reativar a operação para este par?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelActivate}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmActivate}>Sim</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={assetLimitDialogOpen} onOpenChange={setAssetLimitDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Aviso de Limite de Ativos</AlertDialogTitle>
                <AlertDialogDescription>
                    Ter mais de 4 pares trabalhando de forma simultânea pode diminuir a taxa de sucesso das operações.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={handleCancelAssetLimit}>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmAssetLimit} className={cn(buttonVariants({ variant: "destructive" }))}>
                    Continuar
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={deleteAssetDialogOpen} onOpenChange={setDeleteAssetDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                <AlertDialogDescription>
                    Você tem certeza de que deseja excluir este par de ativos? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={handleCancelDeleteAsset}>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmDeleteAsset} className={cn(buttonVariants({ variant: "destructive" }))}>
                    Excluir
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={openPositionsWarningDialogOpen} onOpenChange={setOpenPositionsWarningDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Cuidado!</AlertDialogTitle>
                <AlertDialogDescription>
                    Ainda há operações abertas para esse par. Deseja fechar as operações e remover o par?
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={handleCancelClosePositions}>Manter par</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmClosePositions} className={cn(buttonVariants({ variant: "destructive" }))}>
                    Fechar operações e remover
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
