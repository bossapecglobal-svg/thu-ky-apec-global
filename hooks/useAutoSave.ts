'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';

type SaveFunction = () => Promise<void>;

interface UseAutoSaveOptions {
  debounceMs?: number;
  onSavingChange?: (saving: boolean) => void;
  onError?: (error: Error) => void;
}

interface DebouncedFunction {
  (): Promise<void>;
  flush: () => Promise<void>;
  cancel: () => void;
}

/**
 * Custom debounce implementation with flush capability for Firestore autosave
 * Ensures data is saved even on immediate unmount/reload
 */
function createDebouncedSave(onSave: SaveFunction, debounceMs: number): DebouncedFunction {
  let timeoutId: NodeJS.Timeout | null = null;
  let isExecuting = false;

  const debouncedFn = async () => {
    if (timeoutId) clearTimeout(timeoutId);

    return new Promise<void>((resolve) => {
      timeoutId = setTimeout(async () => {
        try {
          isExecuting = true;
          await onSave();
        } finally {
          isExecuting = false;
          timeoutId = null;
          resolve();
        }
      }, debounceMs);
    });
  };

  debouncedFn.flush = async () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (!isExecuting) {
      try {
        await onSave();
      } catch (error) {
        // Silently fail on flush if user not authenticated - will retry on next edit
        console.debug('[v0] Flush skipped (user not authenticated):', error);
      }
    }
  };

  debouncedFn.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debouncedFn;
}

export function useAutoSave(
  onSave: SaveFunction,
  dependencies: unknown[] = [],
  options: UseAutoSaveOptions = {}
) {
  const { debounceMs = 600, onSavingChange, onError } = options;
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveError, setSaveError] = useState<Error | null>(null);
  
  const debouncedSaveRef = useRef<DebouncedFunction | null>(null);
  const isFirstRenderRef = useRef(true);
  const savingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize debounced save function
  useEffect(() => {
    const executeWithStatus = async () => {
      try {
        setIsSaving(true);
        onSavingChange?.(true);
        
        await onSave();
        
        setLastSaved(new Date());
        setSaveError(null);
        
        // Keep saving indicator for 500ms for better UX
        if (savingTimeoutRef.current) clearTimeout(savingTimeoutRef.current);
        savingTimeoutRef.current = setTimeout(() => {
          setIsSaving(false);
          onSavingChange?.(false);
        }, 500);
      } catch (error) {
        const err = error instanceof Error ? error : new Error('Unknown error');
        
        // Only show error if it's not an auth error (silent fail for auth during unmount)
        if (!err.message.includes('not authenticated')) {
          setSaveError(err);
          onError?.(err);
          console.error('[v0] Autosave error:', err);
        } else {
          console.debug('[v0] Autosave skipped - user not authenticated');
        }
        
        setIsSaving(false);
        onSavingChange?.(false);
      }
    };

    debouncedSaveRef.current = createDebouncedSave(executeWithStatus, debounceMs);

    return () => {
      if (savingTimeoutRef.current) clearTimeout(savingTimeoutRef.current);
    };
  }, [debounceMs, onSave, onSavingChange, onError]);

  // Memoize dependencies to ensure consistent array length
  const stableDependencies = useMemo(() => {
    // Always return array of same length, using empty string for undefined values
    return [
      dependencies[0] ?? null,
      dependencies[1] ?? null,
      dependencies[2] ?? null,
      dependencies[3] ?? null,
      dependencies[4] ?? null,
      dependencies[5] ?? null,
      dependencies[6] ?? null,
      dependencies[7] ?? null,
      dependencies[8] ?? null,
    ];
  }, [dependencies]);

  // Trigger autosave on dependencies change
  useEffect(() => {
    // Skip first render to avoid saving default state
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (debouncedSaveRef.current) {
      debouncedSaveRef.current();
    }
  }, stableDependencies);

  // Flush pending saves on unmount to prevent data loss on reload
  useEffect(() => {
    return () => {
      if (debouncedSaveRef.current) {
        debouncedSaveRef.current.flush().catch((error) => {
          console.error('[v0] Failed to flush autosave on unmount:', error);
        });
      }
      if (savingTimeoutRef.current) clearTimeout(savingTimeoutRef.current);
    };
  }, []);

  return {
    isSaving,
    lastSaved,
    saveError,
    flush: useCallback(async () => {
      if (debouncedSaveRef.current) {
        await debouncedSaveRef.current.flush();
      }
    }, []),
  };
}
