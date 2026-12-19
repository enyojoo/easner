"use client"

import * as React from "react"
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client"
import { getBrowserQueryClient } from "@/lib/query/query-client"
import {
  PORTAL_QUERY_CACHE_BUSTER,
  PORTAL_QUERY_CACHE_MAX_AGE_MS,
  createPortalQueryPersister,
  probeStoredUserId,
  shouldPersistPortalQuery,
} from "@/lib/query/web-persist"

/**
 * Persisted query provider (the admin's pattern): reloads paint every page from the on-device cache at once, then
 * freshen silently. No global fetching bar: background refreshes are invisible.
 */
export function PortalQueryProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getBrowserQueryClient()
  // Seeded synchronously: PersistQueryClientProvider restores exactly once, on the first commit.
  const [userId] = React.useState<string | null>(() => probeStoredUserId())
  const persister = React.useMemo(() => createPortalQueryPersister(userId), [userId])

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        buster: PORTAL_QUERY_CACHE_BUSTER,
        maxAge: PORTAL_QUERY_CACHE_MAX_AGE_MS,
        dehydrateOptions: { shouldDehydrateQuery: shouldPersistPortalQuery },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  )
}
