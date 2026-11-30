"use client";

import { useCallback, useEffect, useState } from "react";
import { storeDatabase } from "@/lib/database/client";
import type { StoreDatabaseSnapshot, StoreSnapshot } from "@/lib/database/types";
import { mockDb } from "@/lib/mock-db";
import { getStoreLoadErrorMessage } from "./database/errors";

const fallbackSnapshot: StoreSnapshot = {
  products: mockDb.products.findAll(),
  categories: mockDb.categories.findAll(),
  orders: mockDb.orders.findAll(),
  settings: mockDb.settings.get(),
};

export function useStoreDatabase(): StoreDatabaseSnapshot {
  const [snapshot, setSnapshot] = useState<StoreSnapshot>(fallbackSnapshot);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      const nextSnapshot = await storeDatabase.getSnapshot();
      setSnapshot(nextSnapshot);
      setStatus("success");
    } catch (loadError) {
      setError(getStoreLoadErrorMessage(loadError));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    storeDatabase
      .getSnapshot()
      .then((nextSnapshot) => {
        setSnapshot(nextSnapshot);
        setStatus("success");
      })
      .catch((loadError) => {
        setError(getStoreLoadErrorMessage(loadError));
        setStatus("error");
      });
  }, []);

  return {
    ...snapshot,
    status,
    error,
    refresh,
  } satisfies StoreDatabaseSnapshot;
}

