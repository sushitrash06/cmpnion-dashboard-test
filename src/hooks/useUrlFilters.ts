import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export function useUrlFilters<T extends Record<string, string | number>>(
  defaultValues: T
) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize state from URL or default values
  const [filters, setFilters] = useState<T>(() => {
    const initialFilters = { ...defaultValues };
    for (const key in defaultValues) {
      const val = searchParams.get(key);
      if (val !== null) {
        // Simple type coercion based on default value type
        if (typeof defaultValues[key] === "number") {
          (initialFilters as any)[key] = Number(val);
        } else {
          (initialFilters as any)[key] = val;
        }
      }
    }
    return initialFilters;
  });

  // Sync state to URL whenever it changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    let hasChanges = false;

    for (const key in filters) {
      const val = filters[key];
      // Only set in URL if different from default (cleaner URLs)
      if (val !== defaultValues[key]) {
        params.set(key, String(val));
        hasChanges = true;
      } else {
        params.delete(key);
      }
    }

    // Only update if URL actually needs changing to prevent loops
    if (params.toString() !== searchParams.toString()) {
      setSearchParams(params, { replace: true });
    }
  }, [filters, defaultValues, searchParams, setSearchParams]);

  const setFilter = <K extends keyof T>(key: K, value: T[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(defaultValues);
  };

  return { filters, setFilter, setFilters, resetFilters };
}
