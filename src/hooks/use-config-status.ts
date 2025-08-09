
"use client";

import { useState, useEffect } from 'react';
import { format } from 'date-fns';

interface ConfigStatus {
  version: string;
  appliedAt: string;
}

// Mock service call
const fetchConfigStatus = async (): Promise<ConfigStatus> => {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Simulate changing data
  const mockVersion = `v${Math.floor(Math.random() * 5) + 48}`; // v48 to v52
  const now = new Date();
  const mockAppliedAt = format(now, 'HH:mm:ss');

  return { version: mockVersion, appliedAt: mockAppliedAt };
};


export const useConfigStatus = () => {
  const [version, setVersion] = useState<string | null>(null);
  const [appliedAt, setAppliedAt] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('--:--:--');
  const [isConnected, setIsConnected] = useState(true);
  const [errorCount, setErrorCount] = useState(0);

  useEffect(() => {
    const updateStatus = () => {
      fetchConfigStatus()
        .then(data => {
          setVersion(data.version);
          setAppliedAt(data.appliedAt);
          setLastUpdated(format(new Date(), 'HH:mm:ss'));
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

  return { version, appliedAt, lastUpdated, isConnected, errorCount };
};
