"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { store } from "@/lib/store"
import { generateId } from "@/lib/utils"
import { simulateAIAuth } from "@/lib/ai-auth"
import type { Skill, Certification } from "@/types"
import { emptySkill } from "@/types"
import { X, Plus, Link2, CirclePlay, ChevronDown, ChevronUp, Shield } from "lucide-react"

interface EditableSkill {
  key: string
  name: string
  certs: { title: string; issuer: string }[]
  demoUrl: string
  githubLinks: string[]
  expanded: boolean
  verified: boolean | null
}

function SetupContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userId = searchParams.get("id")
  const role = searchParams.get("role")

  const [bio, setBio] = useState("")
  const [skillInput, setSkillInput] = useState("")
  const [editableSkills, setEditableSkills] = useState<EditableSkill[]>([])
  const [skillWantedInput, setSkillWantedInput] = useState("")
  const [skillsWanted, setSkillsWanted] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const isTutorOrSwapper = role === "tutor" || role === "swapper"

  const addSkill = () => {
    const name = skillInput.trim()
    if (name && !editableSkills.find((s) => s.name === name)) {
      setEditableSkills([
        ...editableSkills,
        { key: generateId(), name, certs: [], demoUrl: "", githubLinks: [], expanded: true, verified: null },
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
      const title = (document.getElementById(`cert-title-${key}`) as HTMLInputElement)?.value
      const issuer = (document.getElementById(`cert-issuer-${key}`) as HTMLInputElement)?.value
      if (!title?.trim() || !issuer?.trim()) return s
      return { ...s, certs: [...s.certs, { title: title.trim(), issuer: issuer.trim() }] }
    }))
    ;(document.getElementById(`cert-title-${key}`) as HTMLInputElement)!.value = ""
    ;(document.getElementById(`cert-issuer-${key}`) as HTMLInputElement)!.value = ""
  }

  const removeCert = (key: string, idx: number) => {
    setEditableSkills(editableSkills.map((s) =>
      s.key === key ? { ...s, certs: s.certs.filter((_, i) => i !== idx) } : s
    ))
  }

  const addGithub = (key: string) => {
    const input = document.getElementById(`github-${key}`) as HTMLInputElement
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

  const handleSubmit = () => {
    if (!userId) return
    setLoading(true)

    const user = store.getUser(userId)
    if (!user) return

    const skillObjects: Skill[] = editableSkills.map((es) => {
      let certs: Certification[] = es.certs.map((c) => ({
        id: generateId(),
        title: c.title,
        issuer: c.issuer,
        fileUrl: "",
      }))
      let demoUrl = es.demoUrl
      let githubLinks = es.githubLinks

      if (isTutorOrSwapper && certs.length === 0 && !demoUrl && githubLinks.length === 0) {
        certs = [
          { id: generateId(), title: `Beginner ${es.name} Course`, issuer: "Self-taught", fileUrl: "" },
          { id: generateId(), title: `${es.name} Project Portfolio`, issuer: "Personal Projects", fileUrl: "" },
        ]
        demoUrl = `https://www.youtube.com/embed/dQw4w9WgXcQ`
        githubLinks = [`https://github.com/demo/${es.name.toLowerCase().replace(/\s+/g, "-")}`]
      }

      const skill: Skill = {
        id: generateId(),
        name: es.name,
        category: "",
        certifications: certs,
        demoVideoUrl: demoUrl,
        githubLinks: githubLinks,
        pastWorkLinks: [],
        authStatus: "pending",
      }
      if (isTutorOrSwapper) {
        const result = simulateAIAuth(skill)
        skill.authStatus = result.passed ? "verified" : "pending"
      }
      return skill
    })

    const skillWantedObjects = skillsWanted.map((s) => emptySkill(s))

    store.updateUser(userId, {
      bio,
      skills: skillObjects,
      skillsWanted: skillWantedObjects,
    })

    router.push("/auth/login")
  }

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold gradient-text">Set up your profile</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-2">
            Tell the community about yourself and your skills
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>About you</CardTitle>
            <CardDescription>Write a short bio to introduce yourself</CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full min-h-[100px] rounded-[calc(var(--radius))] border border-[hsl(var(--border))] bg-transparent p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
              placeholder="I'm a passionate developer who loves teaching Python and Java..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skills you can teach</CardTitle>
            <CardDescription>
              {isTutorOrSwapper
                ? "Add skills and provide proof (certifications, demo, links) for each one to get AI-verified."
                : "Add the skills you're proficient in."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="e.g., Python, Java, Dancing..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              />
              <Button variant="outline" onClick={addSkill} type="button">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-3">
              {editableSkills.map((skill) => (
                <Card key={skill.key} className="!p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" className="text-sm">{skill.name}</Badge>
                      {skill.verified === true && (
                        <Badge variant="success"><Shield className="h-3 w-3 mr-1" />Verified</Badge>
                      )}
                      {skill.verified === false && (
                        <Badge variant="warning">Pending</Badge>
                      )}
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
                  {isTutorOrSwapper && skill.expanded && (
                    <div className="mt-3 space-y-3 border-t border-[hsl(var(--border))] pt-3">
                      <div>
                        <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-1">Certifications</p>
                        <div className="flex gap-2 mb-2">
                          <Input id={`cert-title-${skill.key}`} placeholder="Certificate title" className="h-8 text-xs" />
                          <Input id={`cert-issuer-${skill.key}`} placeholder="Issued by" className="h-8 text-xs" />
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
                          <Input id={`github-${skill.key}`} placeholder="https://github.com/..." className="h-8 text-xs" />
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
                        <Button variant="ghost" size="sm" onClick={() => {
                          const testSkill: Skill = {
                            id: "",
                            name: skill.name,
                            category: "",
                            certifications: skill.certs.map((c) => ({ id: "", title: c.title, issuer: c.issuer, fileUrl: "" })),
                            demoVideoUrl: skill.demoUrl,
                            githubLinks: skill.githubLinks,
                            pastWorkLinks: [],
                            authStatus: "pending",
                          }
                          const result = simulateAIAuth(testSkill)
                          setEditableSkills(editableSkills.map((s) =>
                            s.key === skill.key ? { ...s, verified: result.passed } : s
                          ))
                        }} type="button">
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
            <CardTitle>Skills you want to learn</CardTitle>
            <CardDescription>What are you looking to learn from others?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="e.g., React, Guitar, Photography..."
                value={skillWantedInput}
                onChange={(e) => setSkillWantedInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkillWanted())}
              />
              <Button variant="outline" onClick={addSkillWanted} type="button">
                <Plus className="h-4 w-4" />
              </Button>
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

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => router.push("/auth/login")}>
            Skip
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Complete Setup"}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function ProfileSetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-center">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Loading...</p>
        </div>
      </div>
    }>
      <SetupContent />
    </Suspense>
  )
}
