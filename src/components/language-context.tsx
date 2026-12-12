import { createContext, useContext } from 'react';

export type Lang = 'en' | 'km';

export type LanguageContextValue = {
  lang: Lang;
  toggleLang: () => void;
  t: (en: string, km: string) => string;
};

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  toggleLang: () => {},
  t: (en) => en,
});

export const useLang = () => useContext(LanguageContext);
