
"use client";

import { useState, useEffect } from 'react';
import { format } from 'date-fns';

interface ConfigStatus {
  version: string;
  appliedAt: string;
  appliedAtDate: Date;
}

// Mock service call
const fetchConfigStatus = async (): Promise<ConfigStatus> => {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const now = new Date();
  const mockVersion = `v${Math.floor(Math.random() * 5) + 48}`; // v48 to v52
  
  // A API sempre retorna o timestamp em UTC
  const mockAppliedAt = format(now, 'HH:mm:ss');

  return { version: mockVersion, appliedAt: mockAppliedAt, appliedAtDate: now };
};


export const useConfigStatus = () => {
  const [version, setVersion] = useState<string | null>(null);
  const [appliedAt, setAppliedAt] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('--:--:--');
  const [isConnected, setIsConnected] = useState(true);
  const [errorCount, setErrorCount] = useState(0);
  const [localTimeSuffix, setLocalTimeSuffix] = useState('...'); // Start with a neutral value

  // This useEffect will run only on the client, after hydration
  useEffect(() => {
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (timezone.toLowerCase() === 'utc') {
        setLocalTimeSuffix('UTC');
      } else {
        setLocalTimeSuffix('local');
      }
    } catch (e) {
      setLocalTimeSuffix('UTC'); // Fallback
    }
  }, []);


  const getLocalTime = (date: Date) => {
    try {
        // Tenta obter o fuso horário local e formatar
        return format(date, 'HH:mm:ss');
    } catch (e) {
        // Fallback para UTC se houver erro
        return `${format(date, 'HH:mm:ss')} UTC`;
    }
  }

  useEffect(() => {
    const updateStatus = () => {
      fetchConfigStatus()
        .then(data => {
          setVersion(data.version);
          // Formata o timestamp da API para o horário local
          setAppliedAt(getLocalTime(data.appliedAtDate));
          setLastUpdated(getLocalTime(new Date()));
          setIsConnected(true);
          setErrorCount(0);
        })
        .catch(err => {
          console.error("Failed to fetch config status:", err);
          setIsConnected(false);
          setErrorCount(prev => prev + 1);
        });
    };

    updateStatus(); // Initial fetch
    const intervalId = setInterval(updateStatus, 15000); // Poll every 15 seconds

    return () => clearInterval(intervalId);
  }, []);

  const appliedAtLabel = appliedAt ? appliedAt.includes('UTC') ? `aplicada às ${appliedAt}` : `aplicada às ${appliedAt} (${localTimeSuffix})` : '';

  return { version, appliedAt: appliedAtLabel, lastUpdated, isConnected, errorCount, localTimeSuffix };
};
