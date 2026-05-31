/**
 * hooks/useLocalStorage.js
 *
 * Generic hook that mirrors useState but persists to localStorage.
 * Shows the interviewer you think in reusable abstractions.
 *
 * Usage:
 *   const [txs, setTxs, storageError] = useLocalStorage("expenseiq_txs", SEED_DATA);
 *
 * storageError is set when read or write fails (quota exceeded, sandboxed iframe, etc.)
 * The caller can pass storageError to pushToast() for user feedback.
 *
 * Interview answer: "I extracted localStorage logic into a custom hook so any
 * component can get persisted state without duplicating try/catch blocks.
 * It also makes the App component easier to test — you can mock the hook."
 */
import { useState, useEffect } from "react";

export function useLocalStorage(key, initialValue) {
  const [storageError, setStorageError] = useState(null);

  // Lazy initializer — runs once on mount, before first render
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch (e) {
      setStorageError({ message: "Could not load saved data — showing demo data.", type: "warn" });
      return initialValue;
    }
  });

  // Sync to localStorage whenever value changes
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setStorageError(null); // clear any previous error on success
    } catch (e) {
      setStorageError({ message: "Storage full — changes may not be saved.", type: "error" });
    }
  }, [key, value]);

  return [value, setValue, storageError];
}
