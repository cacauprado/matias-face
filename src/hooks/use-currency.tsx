
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

type Currency = 'USDT' | 'BRL';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatCurrency: (value: number, options?: Intl.NumberFormatOptions & {compact?: boolean}) => string;
  brlUsdtRate: number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

// Mock rate, in a real app this would come from the backend.
const MOCK_BRL_USDT_RATE = 5.35; 

export const CurrencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>('USDT');
  const [brlUsdtRate, setBrlUsdtRate] = useState(MOCK_BRL_USDT_RATE);
  const [isInitialized, setIsInitialized] = useState(false);


  useEffect(() => {
    try {
      const savedCurrency = localStorage.getItem('automatias.currency') as Currency | null;
      if (savedCurrency && ['USDT', 'BRL'].includes(savedCurrency)) {
        setCurrencyState(savedCurrency);
      }
    } catch (error) {
        console.warn("Could not read currency from localStorage", error)
    }
    setIsInitialized(true);
  }, []);

  const setCurrency = (newCurrency: Currency) => {
     if (isInitialized) {
        try {
            localStorage.setItem('automatias.currency', newCurrency);
        } catch (error) {
            console.warn(`Could not save currency "${newCurrency}" to localStorage`, error)
        }
        setCurrencyState(newCurrency);
     }
  };

  const formatCurrency = useCallback((value: number, options: Intl.NumberFormatOptions & {compact?: boolean} = {}) => {
    const {compact, ...intlOptions} = options;
    const finalValue = currency === 'BRL' ? value * brlUsdtRate : value;
    const style = currency === 'BRL' ? 'currency' : 'decimal';
    const currencySymbol = currency === 'BRL' ? 'BRL' : undefined;

    const defaultOptions: Intl.NumberFormatOptions = {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    };
    
    if (style === 'currency') {
        defaultOptions.style = 'currency';
        defaultOptions.currency = currencySymbol;
    }

    if (compact) {
        if(Math.abs(finalValue) < 1000) {
            if (currency === 'BRL') return new Intl.NumberFormat('pt-BR', {...defaultOptions, ...intlOptions}).format(finalValue);
            return `$${new Intl.NumberFormat('en-US', {...defaultOptions, style: 'decimal', ...intlOptions}).format(finalValue)}`;
        }
       return new Intl.NumberFormat('en-US', {
            notation: "compact",
            compactDisplay: "short",
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
            ...intlOptions
        }).format(finalValue);
    }
    
    if (currency === 'BRL') {
        return new Intl.NumberFormat('pt-BR', {...defaultOptions, ...intlOptions}).format(finalValue);
    }

    // Default to USDT
    return `$${new Intl.NumberFormat('en-US', {...defaultOptions, style: 'decimal', ...intlOptions}).format(finalValue)}`;

  }, [currency, brlUsdtRate]);

  const value = { currency, setCurrency, formatCurrency, brlUsdtRate };

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
