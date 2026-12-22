'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useToast } from './ToastContext';

const CompareContext = createContext(null);
const STORAGE_KEY = 'balaji_compare_slugs';

export function CompareProvider({ children }) {
  const [slugs, setSlugs] = useState([]);
  const [ready, setReady] = useState(false);
  const toast = useToast();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSlugs(parsed.slice(0, 3));
      }
    } catch (_) {
      // ignore storage errors
    }
    setReady(true);
  }, []);

  const persist = (next) => {
    setSlugs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_) {
      // ignore
    }
  };

  const toggleCompare = useCallback((slug) => {
    if (!slug) return;
    if (slugs.includes(slug)) {
      persist(slugs.filter((s) => s !== slug));
      toast?.info('Removed from comparison list');
      return;
    }
    if (slugs.length >= 3) {
      toast?.error('You can compare up to 3 vehicles at once.');
      return;
    }
    persist([...slugs, slug]);
    toast?.success('Added to comparison list');
  }, [slugs, toast]);

  const removeCompare = useCallback((slug) => {
    persist(slugs.filter((s) => s !== slug));
  }, [slugs]);

  const clearCompare = useCallback(() => {
    persist([]);
  }, []);

  const setCompare = useCallback((list) => {
    persist([...new Set((list || []).filter(Boolean))].slice(0, 3));
  }, []);

  return (
    <CompareContext.Provider value={{ slugs, ready, toggleCompare, removeCompare, clearCompare, setCompare, isCompared: (s) => slugs.includes(s) }}>
      {children}
    </CompareContext.Provider>
  );
}

export const useCompare = () => useContext(CompareContext);
