"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { storeDatabase } from "@/lib/database/client";
import type { StoreDatabaseSnapshot, StoreSnapshot } from "@/lib/database/types";
import type { StoreLoadStatus } from "@/lib/database/store-load-state";
import { mockDb } from "@/lib/demo/mock-db";
import { getStoreLoadErrorMessage } from "@/lib/database/errors";

const fallbackSnapshot: StoreSnapshot = {
  products: mockDb.products.findAll(),
  categories: mockDb.categories.findAll(),
  orders: mockDb.orders.findAll(),
  settings: mockDb.settings.get(),
};

export function useStoreDatabase(): StoreDatabaseSnapshot {
  const [snapshot, setSnapshot] = useState<StoreSnapshot>(fallbackSnapshot);
  const [status, setStatus] = useState<StoreLoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const activeRef = useRef(true);
  const latestRequestRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++latestRequestRef.current;
    setStatus("loading");
    setError(null);
    try {
      const nextSnapshot = await storeDatabase.getSnapshot();
      if (activeRef.current && latestRequestRef.current === requestId) {
        setSnapshot(nextSnapshot);
        setStatus("success");
      }
    } catch (loadError) {
      if (activeRef.current && latestRequestRef.current === requestId) {
        setError(getStoreLoadErrorMessage(loadError));
        setStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    activeRef.current = true;
    const requestId = ++latestRequestRef.current;
    storeDatabase
      .getSnapshot()
      .then((nextSnapshot) => {
        if (activeRef.current && latestRequestRef.current === requestId) {
          setSnapshot(nextSnapshot);
          setStatus("success");
        }
      })
      .catch((loadError) => {
        if (activeRef.current && latestRequestRef.current === requestId) {
          setError(getStoreLoadErrorMessage(loadError));
          setStatus("error");
        }
      });
    return () => {
      activeRef.current = false;
    };
  }, []);

  return {
    ...snapshot,
    status,
    error,
    refresh,
  } satisfies StoreDatabaseSnapshot;
}

