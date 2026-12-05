// ============================================================
// TravelBuddy AI — Language Context
// ============================================================
import { createContext, useContext, useState, useEffect } from 'react'
import { getT } from '../i18n/translations'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('tb-lang') || 'en')

  useEffect(() => { localStorage.setItem('tb-lang', lang) }, [lang])

  const t = getT(lang)

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => useContext(LanguageContext)
