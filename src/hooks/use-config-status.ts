"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";

interface ConfigStatus {
  version: string;       // ex.: "v51"
  appliedAtDate: Date;   // quando ESSA versão foi aplicada (imutável p/ v51)
}

// --- mocks de exemplo ---
let currentConfig = { version: `v${Math.floor(Math.random() * 5) + 48}`, appliedAtDate: new Date() };
const fetchConfigStatus = async (): Promise<ConfigStatus> => {
  await new Promise(r => setTimeout(r, 200));
  if (Math.random() > 0.95) currentConfig = { version: `v${Math.floor(Math.random() * 5) + 48}`, appliedAtDate: new Date() };
  return { version: currentConfig.version, appliedAtDate: currentConfig.appliedAtDate };
};
const pingHeartbeat = async () => {
  await new Promise(r => setTimeout(r, 120)); // simula conexão ok
  return true;
};
// -----------------------------------------

const fmtLocal = (d: Date) => format(d, "HH:mm:ss");

export const useConfigStatus = () => {
  // estado exibido
  const [version, setVersion] = useState<string | null>(null);
  const [appliedAt, setAppliedAt] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("--:--:--");
  const [isConnected, setIsConnected] = useState(true);
  const [errorCount, setErrorCount] = useState(0);

  // refs para comparar sem disparar renders
  const versionRef = useRef<string | null>(null);
  const appliedAtTsRef = useRef<number | null>(null);

  const localTimeSuffix = useMemo(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      return tz.toLowerCase().includes("utc") ? "UTC" : "local";
    } catch {
      return "UTC";
    }
  }, []);

  // ---- poll de CONFIG (lento) ----
  const pollConfig = useCallback(async () => {
    try {
      const data = await fetchConfigStatus();
      const ts = new Date(data.appliedAtDate).getTime();

      // só atualiza se versão OU timestamp mudarem
      if (versionRef.current !== data.version || appliedAtTsRef.current !== ts) {
        versionRef.current = data.version;
        appliedAtTsRef.current = ts;

        setVersion(data.version);
        setAppliedAt(fmtLocal(new Date(ts)));
      }
    } catch (e) {
      // erro de config não deve impactar o heartbeat
      console.error("config poll failed", e);
    }
  }, []);

  // ---- poll de HEARTBEAT (rápido) ----
  const pollHeartbeat = useCallback(async () => {
    try {
      await pingHeartbeat();
      setIsConnected(true);
      setErrorCount(0);
      setLastUpdated(fmtLocal(new Date())); // apenas hora local atual
    } catch (e) {
      setIsConnected(false);
      setErrorCount((n) => n + 1);
    }
  }, []);

  useEffect(() => {
    // primeira carga
    pollConfig();
    pollHeartbeat();

    // intervalos separados
    const idConfig = setInterval(pollConfig, 60_000);   // 60s
    const idBeat   = setInterval(pollHeartbeat, 15_000); // 15s

    return () => {
      clearInterval(idConfig);
      clearInterval(idBeat);
    };
  }, [pollConfig, pollHeartbeat]);

  // label final (config NÃO muda com o heartbeat)
  const appliedAtLabel =
    version && appliedAt ? `Config ${version} • aplicada às ${appliedAt} (${localTimeSuffix})` : null;

  return { version, appliedAt: appliedAtLabel, lastUpdated, isConnected, errorCount, localTimeSuffix };
};
