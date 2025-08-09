
import { Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-full items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-4">
            <Logo className="h-6 w-auto text-primary" />
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <span>Config v48</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground"></span>
                <span>aplicada às 14:32 UTC</span>
            </div>
        </div>
        <Button variant="ghost" size="icon">
          <Power className="h-5 w-5" />
          <span className="sr-only">Logout</span>
        </Button>
      </div>
    </header>
  );
}
