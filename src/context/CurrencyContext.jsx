// ============================================================
// TravelBuddy AI — Currency Context
// ============================================================
import { createContext, useContext, useState, useEffect } from 'react'

const CurrencyContext = createContext(null)

export const CURRENCIES = {
  USD: { symbol: '$',  rate: 1,      label: 'USD — US Dollar' },
  INR: { symbol: '₹',  rate: 84.5,   label: 'INR — Indian Rupee' },
  EUR: { symbol: '€',  rate: 0.92,   label: 'EUR — Euro' },
  GBP: { symbol: '£',  rate: 0.79,   label: 'GBP — British Pound' },
  AUD: { symbol: 'A$', rate: 1.53,   label: 'AUD — Australian Dollar' },
  JPY: { symbol: '¥',  rate: 150,    label: 'JPY — Japanese Yen' },
}

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyCode] = useState(() => localStorage.getItem('tb-currency') || 'USD')

  useEffect(() => { localStorage.setItem('tb-currency', currency) }, [currency])

  const info = CURRENCIES[currency] || CURRENCIES.USD

  const format = (usd) => {
    if (usd == null || isNaN(usd)) return `${info.symbol}0`
    const amount = Math.round(Number(usd) * info.rate)
    return `${info.symbol}${amount.toLocaleString()}`
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrencyCode, format, symbol: info.symbol, rate: info.rate }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export const useCurrency = () => useContext(CurrencyContext)
