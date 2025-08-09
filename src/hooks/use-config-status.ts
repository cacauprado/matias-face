
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";

interface ConfigStatus {
  version: string;          // ex.: "v51"
  appliedAtDate: Date;      // quando essa versão foi aplicada
}

// --- mock (troca a versão raramente) ---
let currentConfig = { version: `v${Math.floor(Math.random() * 5) + 48}`, appliedAtDate: new Date() };
const fetchConfigStatus = async (): Promise<ConfigStatus> => {
  await new Promise(r => setTimeout(r, 300));
  if (Math.random() > 0.95) currentConfig = { version: `v${Math.floor(Math.random() * 5) + 48}`, appliedAtDate: new Date() };
  return { version: currentConfig.version, appliedAtDate: currentConfig.appliedAtDate };
};
// ---------------------------------------

const fmtLocal = (d: Date) => format(d, "HH:mm:ss");

export const useConfigStatus = () => {
  const [version, setVersion] = useState<string | null>(null);
  const [appliedAt, setAppliedAt] = useState<string | null>(null);      // string pronta pra render
  const [lastUpdated, setLastUpdated] = useState<string>("--:--:--");   // heartbeat
  const [isConnected, setIsConnected] = useState(true);
  const [errorCount, setErrorCount] = useState(0);
  const [localTimeSuffix, setLocalTimeSuffix] = useState("...");

  // guarda a última versão já aplicada para comparar sem disparar renders
  const versionRef = useRef<string | null>(null);

  useEffect(() => {
    // This effect runs only on the client, after hydration
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      setLocalTimeSuffix(tz.toLowerCase().includes("utc") ? "UTC" : "local");
    } catch {
      setLocalTimeSuffix("UTC");
    }
  }, []);

  const refresh = async () => {
    try {
      const data = await fetchConfigStatus();

      // heartbeat SEM tocar na versão/appliedAt
      setLastUpdated(fmtLocal(new Date()));
      setIsConnected(true);
      setErrorCount(0);

      // só atualiza versão/appliedAt se a versão mudou
      if (versionRef.current !== data.version) {
        versionRef.current = data.version;
        setVersion(data.version);
        setAppliedAt(fmtLocal(data.appliedAtDate));
      }
    } catch (e) {
      setIsConnected(false);
      setErrorCount((n) => n + 1);
    }
  };

  useEffect(() => {
    // primeira carga
    refresh();
    const id = setInterval(refresh, 15000);
    return () => clearInterval(id);
  }, []);

  const appliedAtFullLabel = 
    version && appliedAt ? `Config ${version} • aplicada às ${appliedAt} (${localTimeSuffix})` : null;

  return { 
    version, 
    appliedAt: appliedAtFullLabel, 
    lastUpdated, 
    isConnected, 
    errorCount, 
    localTimeSuffix 
  };
};
