"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { CopyField } from "@/components/ui/copy-field"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SettingsSection } from "@/components/ui/settings-section"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth-context"
import { errorMessage, usePosts } from "@/lib/queries"
import { useShortLinkChannels, useShortLinkMutations, useShortLinks } from "@/lib/queries-short-links"
import { permissionsFor } from "@/lib/roles"
import { longUrl, prefillManualUtms, previewShortLinkCsv, shortLinkError, shortUrl, type ShortLinkDraft } from "@/lib/short-links"

const EMPTY: ShortLinkDraft = {
  code: "",
  channel: "x",
  destination_path: "/",
  utm_source: "x",
  utm_medium: "social",
  utm_campaign: "kit-v3",
  utm_content: "",
}

export function ShortLinksTab() {
  const { role } = useAuth()
  const { canManageShortLinks, canManageTeam } = permissionsFor(role)
  const posts = usePosts()
  const links = useShortLinks()
  const channels = useShortLinkChannels()
  const mutations = useShortLinkMutations()
  const [draft, setDraft] = useState<ShortLinkDraft>(EMPTY)
  const [postFilter, setPostFilter] = useState("")
  const [csv, setCsv] = useState("")
  const [channelDraft, setChannelDraft] = useState({ channel: "", utm_source: "", utm_medium: "social", utm_campaign: "blog" })
  const preview = csv.trim() ? previewShortLinkCsv(csv) : null
  const error = shortLinkError(draft)

  const blogLinks = useMemo(() => {
    const rows = (links.data ?? []).filter((row) => row.kind === "blog")
    if (!postFilter) return rows
    return rows.filter((row) => row.post_id === postFilter)
  }, [links.data, postFilter])
  const manualLinks = (links.data ?? []).filter((row) => row.kind === "manual")
  const postTitle = new Map((posts.data ?? []).map((post) => [post.id, post.title || post.slug]))

  const fillFromChannel = (channel: string, code: string) => {
    const utms = prefillManualUtms(channel, code)
    setDraft((current) => ({ ...current, channel, ...utms, utm_content: current.utm_content || code }))
  }

  return (
    <div className="space-y-6">
      <SettingsSection title="Manual links" description="Links to pages that are not a blog post. Destinations stay on easner.com.">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Code">
            <Input value={draft.code} disabled={!canManageShortLinks} onChange={(event) => setDraft({ ...draft, code: event.target.value.toLowerCase(), utm_content: draft.utm_content || event.target.value.toLowerCase() })} />
          </Field>
          <Field label="Channel" hint="Leave blank for a link with no tags.">
            <Input value={draft.channel} disabled={!canManageShortLinks} onChange={(event) => fillFromChannel(event.target.value.toLowerCase(), draft.code)} />
          </Field>
          <Field label="Destination path">
            <Input value={draft.destination_path} disabled={!canManageShortLinks} onChange={(event) => setDraft({ ...draft, destination_path: event.target.value })} />
          </Field>
          <Field label="utm_source">
            <Input value={draft.utm_source} disabled={!canManageShortLinks} onChange={(event) => setDraft({ ...draft, utm_source: event.target.value.toLowerCase() })} />
          </Field>
          <Field label="utm_medium">
            <Input value={draft.utm_medium} disabled={!canManageShortLinks} onChange={(event) => setDraft({ ...draft, utm_medium: event.target.value.toLowerCase() })} />
          </Field>
          <Field label="utm_campaign">
            <Input value={draft.utm_campaign} disabled={!canManageShortLinks} onChange={(event) => setDraft({ ...draft, utm_campaign: event.target.value.toLowerCase() })} />
          </Field>
          <Field label="utm_content">
            <Input value={draft.utm_content} disabled={!canManageShortLinks} onChange={(event) => setDraft({ ...draft, utm_content: event.target.value.toLowerCase() })} />
          </Field>
        </div>
        {error && draft.code ? <p className="text-xs font-medium text-destructive-text">{error}</p> : null}
        {canManageShortLinks ? (
          <Button
            type="button"
            size="sm"
            disabled={Boolean(error) || mutations.saveManual.isPending}
            onClick={() =>
              mutations.saveManual.mutate(draft, {
                onSuccess: () => {
                  toast.success("Short link saved")
                  setDraft(EMPTY)
                },
                onError: (err) => toast.error(errorMessage(err, "Couldn’t save the short link.")),
              })
            }
          >
            Save link
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">Editors and owners add manual links.</p>
        )}
        <Table aria-label="Manual short links">
          <TableHeader>
            <TableRow>
              <TableHead>Link</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {manualLinks.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <CopyField inline label="short link" value={shortUrl(row.code, row.channel)} />
                </TableCell>
                <TableCell className="font-mono text-xs">{longUrl(row.destination_path ?? "/", row.channel ? { utm_source: row.utm_source ?? undefined, utm_medium: row.utm_medium ?? undefined, utm_campaign: row.utm_campaign ?? undefined, utm_content: row.utm_content ?? undefined } : null)}</TableCell>
                <TableCell>
                  {canManageShortLinks ? (
                    <Button type="button" variant="ghost" size="sm" onClick={() => mutations.archiveManual.mutate(row.id)}>
                      Archive
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SettingsSection>

      <SettingsSection title="CSV import" description="Columns: code, channel, path, source, medium, campaign, content. Preview errors before saving.">
        <Textarea aria-label="Short link CSV" rows={6} value={csv} disabled={!canManageShortLinks} onChange={(event) => setCsv(event.target.value)} />
        {preview?.error ? <p className="text-xs font-medium text-destructive-text">{preview.error}</p> : null}
        {preview?.rows.length ? (
          <ul className="grid gap-1 text-sm">
            {preview.rows.map((row) => (
              <li key={row.line} className={row.error ? "text-destructive-text" : "text-foreground"}>
                Line {row.line}: {row.code || "(no code)"} {row.error ? `— ${row.error}` : "ready"}
              </li>
            ))}
          </ul>
        ) : null}
        {canManageShortLinks ? (
          <Button
            type="button"
            size="sm"
            disabled={!preview || Boolean(preview.error) || preview.rows.some((row) => row.error) || mutations.importRows.isPending}
            onClick={() =>
              preview &&
              mutations.importRows.mutate(preview.rows, {
                onSuccess: () => {
                  toast.success("Imported short links")
                  setCsv("")
                },
                onError: (err) => toast.error(errorMessage(err, "Couldn’t import the CSV.")),
              })
            }
          >
            Import ready rows
          </Button>
        ) : null}
      </SettingsSection>

      <SettingsSection title="Blog links" description="Made automatically for each post. Change the code in the editor before the first publish.">
        <Field label="Filter by post">
          <select className="h-9 rounded-md border border-input bg-background px-2 text-sm" value={postFilter} onChange={(event) => setPostFilter(event.target.value)}>
            <option value="">Every post</option>
            {(posts.data ?? []).map((post) => (
              <option key={post.id} value={post.id}>
                {post.title || post.slug}
              </option>
            ))}
          </select>
        </Field>
        <Table aria-label="Blog short links">
          <TableHeader>
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead>Link</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {blogLinks.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.post_id ? postTitle.get(row.post_id) ?? row.code : row.code}</TableCell>
                <TableCell>
                  <CopyField inline label="blog short link" value={shortUrl(row.code, row.channel)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SettingsSection>

      <SettingsSection title="Blog channels" description="Adding a channel creates its link for every post. Removing one archives those links.">
        <ul className="grid gap-2">
          {(channels.data ?? []).filter((row) => !row.archived_at).map((row) => (
            <li key={row.channel} className="flex items-center justify-between gap-3 text-sm">
              <span>
                {row.channel} · {row.utm_source}/{row.utm_medium}
              </span>
              {canManageTeam ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => mutations.archiveChannel.mutate(row.channel)}>
                  Remove
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
        {canManageTeam ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Channel">
              <Input value={channelDraft.channel} onChange={(event) => setChannelDraft({ ...channelDraft, channel: event.target.value.toLowerCase(), utm_source: channelDraft.utm_source || event.target.value.toLowerCase() })} />
            </Field>
            <Field label="utm_source">
              <Input value={channelDraft.utm_source} onChange={(event) => setChannelDraft({ ...channelDraft, utm_source: event.target.value.toLowerCase() })} />
            </Field>
            <Field label="utm_medium">
              <Input value={channelDraft.utm_medium} onChange={(event) => setChannelDraft({ ...channelDraft, utm_medium: event.target.value.toLowerCase() })} />
            </Field>
            <Field label="utm_campaign">
              <Input value={channelDraft.utm_campaign} onChange={(event) => setChannelDraft({ ...channelDraft, utm_campaign: event.target.value.toLowerCase() })} />
            </Field>
            <Button
              type="button"
              size="sm"
              disabled={!channelDraft.channel || mutations.addChannel.isPending}
              onClick={() =>
                mutations.addChannel.mutate(channelDraft, {
                  onSuccess: () => {
                    toast.success("Channel added")
                    setChannelDraft({ channel: "", utm_source: "", utm_medium: "social", utm_campaign: "blog" })
                  },
                  onError: (err) => toast.error(errorMessage(err, "Couldn’t add the channel.")),
                })
              }
            >
              Add channel
            </Button>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Only owners change the channel list.</p>
        )}
      </SettingsSection>
    </div>
  )
}
