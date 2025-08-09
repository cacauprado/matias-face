
"use client";

import { Power, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { useConfigStatus } from "@/hooks/use-config-status";
import { Skeleton } from "@/components/ui/skeleton";

export function Header() {
  const { version, appliedAt, lastUpdated, isConnected } = useConfigStatus();

  const getLocalTimeSuffix = () => {
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (timezone.toLowerCase() === 'utc') return 'UTC';
      // Para simplicidade, não exibimos o nome completo, mas confirmamos que não é UTC.
      return 'local'; 
    } catch(e) {
      return 'UTC';
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-full items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-4">
          <Logo className="h-6 w-auto text-primary" />
          <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
            {version ? (
              <>
                <span>Config {version}</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground"></span>
                <span>{appliedAt}</span>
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
           <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Circle className={`h-2.5 w-2.5 transition-colors ${isConnected ? 'fill-success' : 'fill-muted'}`} />
                <span>Última atualização: {lastUpdated} ({getLocalTimeSuffix()})</span>
            </div>
          <Button variant="ghost" size="icon">
            <Power className="h-5 w-5" />
            <span className="sr-only">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
