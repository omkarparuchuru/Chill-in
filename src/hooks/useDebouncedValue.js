import { useEffect, useState } from 'react';

/**
 * Debounces rapidly changing values (such as search inputs) by `delay` ms (default 400ms).
 * Clearing to an empty string resets immediately for snappy UI feedback.
 */
export function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    if (value === '' || value === null || value === undefined) {
      setDebounced(value);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
