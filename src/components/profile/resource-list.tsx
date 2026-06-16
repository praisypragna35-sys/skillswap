"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { store } from "@/lib/store"
import { generateId } from "@/lib/utils"
import type { Resource } from "@/types"
import { Plus, Link2, CirclePlay, File, Trash } from "lucide-react"

interface ResourceListProps {
  userId: string
  isOwnProfile: boolean
}

export function ResourceList({ userId, isOwnProfile }: ResourceListProps) {
  const [resources, setResources] = useState<Resource[]>([])
  const [title, setTitle] = useState("")
  const [url, setUrl] = useState("")
  const [desc, setDesc] = useState("")
  const [type, setType] = useState<Resource["type"]>("link")
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    setResources(store.getResourcesByUser(userId))
  }, [userId])

  const addResource = () => {
    if (!title.trim() || !url.trim()) return
    const resource: Resource = {
      id: generateId(),
      userId,
      title: title.trim(),
      url: url.trim(),
      description: desc.trim(),
      type,
      createdAt: new Date().toISOString(),
    }
    store.addResource(resource)
    setResources([...resources, resource])
    setTitle("")
    setUrl("")
    setDesc("")
    setShowForm(false)
  }

  const removeResource = (id: string) => {
    const filtered = resources.filter((r) => r.id !== id)
    setResources(filtered)
    store.setResources(filtered)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-sm">
          <span>Shared Resources</span>
          {isOwnProfile && (
            <Button variant="ghost" size="sm" onClick={() => setShowForm(!showForm)}>
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {showForm && (
          <div className="space-y-2 p-3 rounded-lg border border-[hsl(var(--border))]">
            <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input placeholder="URL" value={url} onChange={(e) => setUrl(e.target.value)} />
            <Input placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
            <div className="flex gap-2">
              {(["link", "video", "pdf", "note"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`px-2 py-1 rounded text-xs font-medium cursor-pointer ${
                    type === t ? "gradient-bg text-white" : "bg-[hsl(var(--secondary))]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={addResource}>Save</Button>
            </div>
          </div>
        )}
        {resources.length === 0 && !showForm && (
          <p className="text-sm text-[hsl(var(--muted-foreground))]">No resources shared yet</p>
        )}
        {resources.map((r) => (
          <div key={r.id} className="flex items-start justify-between p-2 rounded-md hover:bg-[hsl(var(--secondary))] group">
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 flex-1 min-w-0">
              {r.type === "video" ? (
                <CirclePlay className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
              ) : (
                <Link2 className="h-4 w-4 text-[hsl(var(--accent))] mt-0.5 shrink-0" />
              )}
              <div>
                <p className="text-sm font-medium truncate">{r.title}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{r.description}</p>
                <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5 truncate">{r.url}</p>
              </div>
            </a>
            {isOwnProfile && (
              <button onClick={() => removeResource(r.id)} className="opacity-0 group-hover:opacity-100 cursor-pointer">
                <Trash className="h-4 w-4 text-red-500" />
              </button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
