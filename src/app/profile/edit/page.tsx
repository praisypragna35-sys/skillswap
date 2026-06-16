"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { store } from "@/lib/store"
import { simulateAIAuth } from "@/lib/ai-auth"
import { generateId } from "@/lib/utils"
import type { User, Skill, Certification } from "@/types"
import { emptySkill } from "@/types"
import { X, Plus, Save, Shield, ChevronDown, ChevronUp, Link2, CirclePlay } from "lucide-react"

interface EditableSkill {
  key: string
  name: string
  certs: { title: string; issuer: string }[]
  demoUrl: string
  githubLinks: string[]
  expanded: boolean
  verified: boolean | null
  saved: boolean
}

export default function EditProfilePage() {
  const { user: authUser, status } = useAuth()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [bio, setBio] = useState("")
  const [editableSkills, setEditableSkills] = useState<EditableSkill[]>([])
  const [skillInput, setSkillInput] = useState("")
  const [skillWantedInput, setSkillWantedInput] = useState("")
  const [skillsWanted, setSkillsWanted] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated" && authUser?.id) {
      const u = store.getUser(authUser.id)
      if (u) {
        setUser(u)
        setBio(u.bio)
        setEditableSkills(u.skills.map((s) => ({
          key: s.id || generateId(),
          name: s.name,
          certs: s.certifications.map((c) => ({ title: c.title, issuer: c.issuer })),
          demoUrl: s.demoVideoUrl,
          githubLinks: s.githubLinks,
          expanded: false,
          verified: s.authStatus === "verified" ? true : s.authStatus === "pending" ? false : null,
          saved: true,
        })))
        setSkillsWanted(u.skillsWanted.map((s) => s.name))
      }
    }
  }, [status, router, authUser])

  if (!user) return null

  const addSkill = () => {
    const name = skillInput.trim()
    if (name && !editableSkills.find((s) => s.name === name)) {
      setEditableSkills([
        ...editableSkills,
        { key: generateId(), name, certs: [], demoUrl: "", githubLinks: [], expanded: true, verified: null, saved: false },
      ])
      setSkillInput("")
    }
  }

  const removeSkill = (key: string) => {
    setEditableSkills(editableSkills.filter((s) => s.key !== key))
  }

  const toggleExpand = (key: string) => {
    setEditableSkills(editableSkills.map((s) => s.key === key ? { ...s, expanded: !s.expanded } : s))
  }

  const addCert = (key: string) => {
    setEditableSkills(editableSkills.map((s) => {
      if (s.key !== key) return s
      const title = (document.getElementById(`edit-cert-title-${key}`) as HTMLInputElement)?.value
      const issuer = (document.getElementById(`edit-cert-issuer-${key}`) as HTMLInputElement)?.value
      if (!title?.trim() || !issuer?.trim()) return s
      return { ...s, certs: [...s.certs, { title: title.trim(), issuer: issuer.trim() }] }
    }))
    ;(document.getElementById(`edit-cert-title-${key}`) as HTMLInputElement)!.value = ""
    ;(document.getElementById(`edit-cert-issuer-${key}`) as HTMLInputElement)!.value = ""
  }

  const removeCert = (key: string, idx: number) => {
    setEditableSkills(editableSkills.map((s) =>
      s.key === key ? { ...s, certs: s.certs.filter((_, i) => i !== idx) } : s
    ))
  }

  const addGithub = (key: string) => {
    const input = document.getElementById(`edit-github-${key}`) as HTMLInputElement
    const url = input?.value?.trim()
    if (!url) return
    setEditableSkills(editableSkills.map((s) =>
      s.key === key && !s.githubLinks.includes(url)
        ? { ...s, githubLinks: [...s.githubLinks, url] }
        : s
    ))
    input.value = ""
  }

  const removeGithub = (key: string, idx: number) => {
    setEditableSkills(editableSkills.map((s) =>
      s.key === key ? { ...s, githubLinks: s.githubLinks.filter((_, i) => i !== idx) } : s
    ))
  }

  const addSkillWanted = () => {
    if (skillWantedInput.trim() && !skillsWanted.includes(skillWantedInput.trim())) {
      setSkillsWanted([...skillsWanted, skillWantedInput.trim()])
      setSkillWantedInput("")
    }
  }

  const handleSave = () => {
    setSaving(true)
    if (!user) return

    const skillObjects: Skill[] = editableSkills.map((es) => {
      const certs: Certification[] = es.certs.map((c) => ({
        id: generateId(),
        title: c.title,
        issuer: c.issuer,
        fileUrl: "",
      }))
      const skill: Skill = {
        id: es.key,
        name: es.name,
        category: "",
        certifications: certs,
        demoVideoUrl: es.demoUrl,
        githubLinks: es.githubLinks,
        pastWorkLinks: [],
        authStatus: "pending",
      }
      if (user.role === "tutor" || user.role === "swapper") {
        const result = simulateAIAuth(skill)
        skill.authStatus = result.passed ? "verified" : "pending"
      }
      return skill
    })

    const skillWantedObjects = skillsWanted.map((s) => emptySkill(s))

    store.updateUser(user.id, {
      bio,
      skills: skillObjects,
      skillsWanted: skillWantedObjects,
    })

    setSaving(false)
    router.push(`/profile/${user.id}`)
  }

  const handleVerify = (key: string) => {
    const es = editableSkills.find((s) => s.key === key)
    if (!es) return
    const testSkill: Skill = {
      id: "",
      name: es.name,
      category: "",
      certifications: es.certs.map((c) => ({ id: "", title: c.title, issuer: c.issuer, fileUrl: "" })),
      demoVideoUrl: es.demoUrl,
      githubLinks: es.githubLinks,
      pastWorkLinks: [],
      authStatus: "pending",
    }
    const result = simulateAIAuth(testSkill)
    setEditableSkills(editableSkills.map((s) =>
      s.key === key ? { ...s, verified: result.passed } : s
    ))
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Edit Profile</h1>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Bio</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full min-h-[100px] rounded-[calc(var(--radius))] border border-[hsl(var(--border))] bg-transparent p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skills You Teach</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Add a skill..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              />
              <Button variant="outline" onClick={addSkill} type="button"><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="space-y-3">
              {editableSkills.map((skill) => (
                <Card key={skill.key} className="!p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" className="text-sm">{skill.name}</Badge>
                      {skill.verified === true && <Badge variant="success"><Shield className="h-3 w-3 mr-1" />Verified</Badge>}
                      {skill.verified === false && <Badge variant="warning">Pending</Badge>}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => toggleExpand(skill.key)} type="button">
                        {skill.expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => removeSkill(skill.key)} type="button">
                        <X className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                  {(user.role === "tutor" || user.role === "swapper") && skill.expanded && (
                    <div className="mt-3 space-y-3 border-t border-[hsl(var(--border))] pt-3">
                      <div>
                        <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-1">Certifications</p>
                        <div className="flex gap-2 mb-2">
                          <Input id={`edit-cert-title-${skill.key}`} placeholder="Title" className="h-8 text-xs" />
                          <Input id={`edit-cert-issuer-${skill.key}`} placeholder="Issuer" className="h-8 text-xs" />
                          <Button variant="outline" size="sm" onClick={() => addCert(skill.key)} type="button"><Plus className="h-3 w-3" /></Button>
                        </div>
                        {skill.certs.map((c, ci) => (
                          <div key={ci} className="flex items-center justify-between px-2 py-1 rounded bg-[hsl(var(--secondary))] mb-1">
                            <span className="text-xs">{c.title} — {c.issuer}</span>
                            <button onClick={() => removeCert(skill.key, ci)} className="cursor-pointer"><X className="h-3 w-3 text-red-500" /></button>
                          </div>
                        ))}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-1">Demo Video URL</p>
                        <div className="relative">
                          <CirclePlay className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[hsl(var(--muted-foreground))]" />
                          <input
                            className="w-full h-8 pl-7 rounded-[calc(var(--radius))] border border-[hsl(var(--border))] bg-transparent px-2 py-1 text-xs placeholder:text-[hsl(var(--muted-foreground))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                            placeholder="https://youtube.com/watch?v=..."
                            value={skill.demoUrl}
                            onChange={(e) => setEditableSkills(editableSkills.map((s) => s.key === skill.key ? { ...s, demoUrl: e.target.value } : s))}
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-1">GitHub / Portfolio Links</p>
                        <div className="flex gap-2 mb-2">
                          <Input id={`edit-github-${skill.key}`} placeholder="https://github.com/..." className="h-8 text-xs" />
                          <Button variant="outline" size="sm" onClick={() => addGithub(skill.key)} type="button"><Plus className="h-3 w-3" /></Button>
                        </div>
                        {skill.githubLinks.map((link, li) => (
                          <div key={li} className="flex items-center justify-between px-2 py-1 rounded bg-[hsl(var(--secondary))] mb-1">
                            <div className="flex items-center gap-1">
                              <Link2 className="h-3 w-3 text-[hsl(var(--muted-foreground))]" />
                              <span className="text-xs truncate max-w-[250px]">{link}</span>
                            </div>
                            <button onClick={() => removeGithub(skill.key, li)} className="cursor-pointer"><X className="h-3 w-3 text-red-500" /></button>
                          </div>
                        ))}
                      </div>
                      <div className="pt-1">
                        <Button variant="ghost" size="sm" onClick={() => handleVerify(skill.key)} type="button">
                          <Shield className="h-3 w-3 mr-1" />
                          Check AI Verification
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skills You Want to Learn</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Add a skill..."
                value={skillWantedInput}
                onChange={(e) => setSkillWantedInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkillWanted())}
              />
              <Button variant="outline" onClick={addSkillWanted} type="button"><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skillsWanted.map((s) => (
                <Badge key={s} variant="success">
                  {s}
                  <button onClick={() => setSkillsWanted(skillsWanted.filter((x) => x !== s))} className="ml-1.5 cursor-pointer">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
