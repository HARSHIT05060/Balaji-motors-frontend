'use client';
import { createContext, useContext } from 'react';

const SiteContext = createContext({ settings: {}, menus: [], categories: [] });

export function SiteProvider({ value, children }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
