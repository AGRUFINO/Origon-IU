"use client";

import { useState, useEffect } from "react";

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item);
        if (typeof initialValue === 'object' && initialValue instanceof Set) {
          return new Set(parsed) as T;
        }
        return parsed;
      }
      return initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== "undefined") {
        let valueJson = valueToStore;
        if (typeof valueToStore === 'object' && valueToStore instanceof Set) {
          valueJson = Array.from(valueToStore.values()) as T;
        }
        window.localStorage.setItem(key, JSON.stringify(valueJson));
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const item = window.localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item);
         if (typeof initialValue === 'object' && initialValue instanceof Set) {
          setStoredValue(new Set(parsed) as T);
        } else {
          setStoredValue(parsed);
        }
      }
    }
  }, [key, initialValue]);


  return [storedValue, setValue];
}

export { useLocalStorage };
