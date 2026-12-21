"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/lib/auth-context"
import { supabase } from "@/lib/supabase"
import type { ShortLinkDraft } from "@/lib/short-links"

export type ShortLinkRow = {
  id: string
  code: string
  channel: string | null
  kind: "blog" | "manual"
  post_id: string | null
  destination_path: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  archived_at: string | null
  created_at: string
}

export type ChannelRow = {
  channel: string
  utm_source: string
  utm_medium: string
  utm_campaign: string
  sort_order: number
  archived_at: string | null
}

const keys = {
  links: ["admin", "short-links"] as const,
  channels: ["admin", "short-link-channels"] as const,
  post: (id: string) => ["admin", "short-links", id] as const,
}

export function useShortLinks() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: keys.links,
    enabled: adminQueriesEnabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("short_links")
        .select("id, code, channel, kind, post_id, destination_path, utm_source, utm_medium, utm_campaign, utm_content, archived_at, created_at")
        .is("archived_at", null)
        .order("code")
      if (error) throw error
      return (data ?? []) as ShortLinkRow[]
    },
  })
}

export function usePostShortLinks(postId: string) {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: keys.post(postId),
    enabled: adminQueriesEnabled && Boolean(postId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("short_links")
        .select("id, code, channel, kind, post_id, destination_path, utm_source, utm_medium, utm_campaign, utm_content, archived_at, created_at")
        .eq("post_id", postId)
        .is("archived_at", null)
        .order("channel")
      if (error) throw error
      return (data ?? []) as ShortLinkRow[]
    },
  })
}

export function useShortLinkChannels() {
  const { adminQueriesEnabled } = useAuth()
  return useQuery({
    queryKey: keys.channels,
    enabled: adminQueriesEnabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("short_link_channels")
        .select("channel, utm_source, utm_medium, utm_campaign, sort_order, archived_at")
        .order("sort_order")
      if (error) throw error
      return (data ?? []) as ChannelRow[]
    },
  })
}

export function useShortLinkMutations() {
  const queryClient = useQueryClient()
  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: keys.links }),
      queryClient.invalidateQueries({ queryKey: keys.channels }),
      queryClient.invalidateQueries({ queryKey: ["admin", "short-links"] }),
    ])

  const saveManual = useMutation({
    mutationFn: async (draft: ShortLinkDraft & { id?: string }) => {
      const row = {
        code: draft.code.trim().toLowerCase(),
        channel: draft.channel.trim().toLowerCase() || null,
        kind: "manual" as const,
        destination_path: draft.destination_path.trim(),
        utm_source: draft.channel.trim() ? draft.utm_source.trim() : null,
        utm_medium: draft.channel.trim() ? draft.utm_medium.trim() : null,
        utm_campaign: draft.channel.trim() ? draft.utm_campaign.trim() : null,
        utm_content: draft.channel.trim() ? draft.utm_content.trim() : null,
      }
      const query = draft.id
        ? supabase.from("short_links").update(row).eq("id", draft.id)
        : supabase.from("short_links").insert(row)
      const { error } = await query
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  const archiveManual = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("short_links").update({ archived_at: new Date().toISOString() }).eq("id", id).eq("kind", "manual")
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  const importRows = useMutation({
    mutationFn: async (rows: ShortLinkDraft[]) => {
      const { error } = await supabase.from("short_links").insert(
        rows.map((draft) => ({
          code: draft.code,
          channel: draft.channel || null,
          kind: "manual" as const,
          destination_path: draft.destination_path,
          utm_source: draft.channel ? draft.utm_source : null,
          utm_medium: draft.channel ? draft.utm_medium : null,
          utm_campaign: draft.channel ? draft.utm_campaign : null,
          utm_content: draft.channel ? draft.utm_content : null,
        })),
      )
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  const addChannel = useMutation({
    mutationFn: async (row: { channel: string; utm_source: string; utm_medium: string; utm_campaign: string }) => {
      const { error } = await supabase.from("short_link_channels").insert({
        channel: row.channel,
        utm_source: row.utm_source,
        utm_medium: row.utm_medium,
        utm_campaign: row.utm_campaign,
        sort_order: 100,
      })
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  const archiveChannel = useMutation({
    mutationFn: async (channel: string) => {
      const { error } = await supabase.from("short_link_channels").update({ archived_at: new Date().toISOString() }).eq("channel", channel)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  return { saveManual, archiveManual, importRows, addChannel, archiveChannel }
}
