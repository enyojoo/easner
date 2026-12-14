"use client"

import { useEffect, useState, type ReactNode, type RefObject } from "react"
import type { Editor } from "@tiptap/react"

type TableCommand = "addRowBefore" | "addRowAfter" | "deleteRow" | "addColumnBefore" | "addColumnAfter" | "deleteColumn"

/** The table node under the selection, or null when the caret is outside a table. */
function tableElement(editor: Editor): HTMLElement | null {
  if (!editor.isEditable || !editor.isActive("table")) return null
  const { $from } = editor.state.selection
  let depth = $from.depth
  while (depth > 0 && $from.node(depth).type.name !== "table") depth -= 1
  if (depth < 1) return null
  const dom = editor.view.nodeDOM($from.before(depth))
  return dom instanceof HTMLElement ? dom : null
}

function TableButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="rounded-md px-2 py-1 text-xs font-medium text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  )
}

/**
 * Sits in the gap above the table the caret is in. Rows and columns are added beside the current cell; delete
 * removes that row or column. Hidden while the canvas is read-only, and while the caret is outside a table.
 */
export function TableMenu({ editor, containerRef }: { editor: Editor; containerRef: RefObject<HTMLDivElement | null> }) {
  const [box, setBox] = useState<{ top: number; left: number; width: number; from: number } | null>(null)

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current
      const table = container ? tableElement(editor) : null
      if (!container || !table) {
        setBox((current) => (current === null ? current : null))
        return
      }
      const tableRect = table.getBoundingClientRect()
      const holder = container.getBoundingClientRect()
      const next = {
        top: tableRect.top - holder.top,
        left: tableRect.left - holder.left,
        width: tableRect.width,
        from: editor.state.selection.from,
      }
      setBox((current) =>
        current && current.top === next.top && current.left === next.left && current.width === next.width && current.from === next.from
          ? current
          : next,
      )
    }
    measure()
    editor.on("selectionUpdate", measure)
    editor.on("transaction", measure)
    const observer = new ResizeObserver(measure)
    observer.observe(editor.view.dom)
    window.addEventListener("resize", measure)
    return () => {
      editor.off("selectionUpdate", measure)
      editor.off("transaction", measure)
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [editor, containerRef])

  if (!box) return null

  const run = (command: TableCommand) => {
    if (!editor.can()[command]()) return
    editor.chain().focus()[command]().run()
  }

  return (
    <div
      role="toolbar"
      aria-label="Table rows and columns"
      className="absolute z-20 flex max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-border bg-popover p-1 shadow-lift"
      style={{ top: box.top - 6, left: box.left, maxWidth: box.width, transform: "translateY(-100%)" }}
    >
      <span className="px-1.5 text-xs text-muted-foreground">Row</span>
      <TableButton label="Add row above" disabled={!editor.can().addRowBefore()} onClick={() => run("addRowBefore")}>
        Above
      </TableButton>
      <TableButton label="Add row below" disabled={!editor.can().addRowAfter()} onClick={() => run("addRowAfter")}>
        Below
      </TableButton>
      <TableButton label="Delete row" disabled={!editor.can().deleteRow()} onClick={() => run("deleteRow")}>
        Delete
      </TableButton>
      <span className="mx-1 h-4 w-px bg-border" aria-hidden />
      <span className="px-1.5 text-xs text-muted-foreground">Column</span>
      <TableButton label="Add column before" disabled={!editor.can().addColumnBefore()} onClick={() => run("addColumnBefore")}>
        Before
      </TableButton>
      <TableButton label="Add column after" disabled={!editor.can().addColumnAfter()} onClick={() => run("addColumnAfter")}>
        After
      </TableButton>
      <TableButton label="Delete column" disabled={!editor.can().deleteColumn()} onClick={() => run("deleteColumn")}>
        Delete
      </TableButton>
    </div>
  )
}
