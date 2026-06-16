"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Button } from "@/components/ui/button"
import { store } from "@/lib/store"
import { simulateAIAuth, type AuthCheckResult } from "@/lib/ai-auth"
import { generateId } from "@/lib/utils"
import type { Skill, Certification } from "@/types"
import {
  X,
  Plus,
  Shield,
  CheckCircle2,
  CircleAlert,
  CirclePlay,
  Link2,
  Award,
  BookOpen,
  Sparkles,
  ArrowLeft,
  Loader2,
  Rocket,
} from "lucide-react"

export default function PublishSkillPage() {
  const { user: authUser, status } = useAuth()
  const router = useRouter()

  const [skillName, setSkillName] = useState("")
  const [skillCategory, setSkillCategory] = useState("")
  const [skillDescription, setSkillDescription] = useState("")
  const [certs, setCerts] = useState<{ title: string; issuer: string }[]>([])
  const [demoUrl, setDemoUrl] = useState("")
  const [githubLinks, setGithubLinks] = useState<string[]>([])

  const [authResult, setAuthResult] = useState<AuthCheckResult | null>(null)
  const [checking, setChecking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
  }, [status, router])

  const certTitleKey = "publish-cert-title"
  const certIssuerKey = "publish-cert-issuer"
  const githubKey = "publish-github"

  const addCert = () => {
    const title = (document.getElementById(certTitleKey) as HTMLInputElement)?.value?.trim()
    const issuer = (document.getElementById(certIssuerKey) as HTMLInputElement)?.value?.trim()
    if (!title || !issuer) return
    setCerts([...certs, { title, issuer }])
    ;(document.getElementById(certTitleKey) as HTMLInputElement)!.value = ""
    ;(document.getElementById(certIssuerKey) as HTMLInputElement)!.value = ""
  }

  const removeCert = (idx: number) => {
    setCerts(certs.filter((_, i) => i !== idx))
  }

  const addGithub = () => {
    const input = document.getElementById(githubKey) as HTMLInputElement
    const url = input?.value?.trim()
    if (!url) return
    if (!githubLinks.includes(url)) {
      setGithubLinks([...githubLinks, url])
    }
    input.value = ""
  }

  const removeGithub = (idx: number) => {
    setGithubLinks(githubLinks.filter((_, i) => i !== idx))
  }

  const handleAuthenticate = () => {
    if (!skillName.trim()) {
      setError("Please enter a skill name")
      return
    }
    setError("")
    setChecking(true)
    setAuthResult(null)

    const certsObj: Certification[] = certs.map((c) => ({
      id: generateId(),
      title: c.title,
      issuer: c.issuer,
      fileUrl: "",
    }))

    const skill: Skill = {
      id: "",
      name: skillName.trim(),
      category: skillCategory.trim(),
      certifications: certsObj,
      demoVideoUrl: demoUrl.trim(),
      githubLinks: githubLinks,
      pastWorkLinks: [],
      authStatus: "pending",
    }

    setTimeout(() => {
      const result = simulateAIAuth(skill)
      setAuthResult(result)
      setChecking(false)
    }, 800)
  }

  const handlePublish = () => {
    if (!authUser?.id) return
    if (!authResult) {
      handleAuthenticate()
      return
    }

    setSaving(true)

    const certsObj: Certification[] = certs.map((c) => ({
      id: generateId(),
      title: c.title,
      issuer: c.issuer,
      fileUrl: "",
    }))

    const newSkill: Skill = {
      id: generateId(),
      name: skillName.trim(),
      category: skillCategory.trim(),
      certifications: certsObj,
      demoVideoUrl: demoUrl.trim(),
      githubLinks: githubLinks,
      pastWorkLinks: [],
      authStatus: authResult.passed ? "verified" : "pending",
    }

    const user = store.getUser(authUser.id)
    if (!user) return

    store.updateUser(authUser.id, {
      skills: [...user.skills, newSkill],
    })

    setSaving(false)
    router.push(`/profile/${authUser.id}`)
  }

  const canAuthenticate = skillName.trim().length > 0

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>

        <div className="glass rounded-2xl p-8 sm:p-10 mb-8 card-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg text-white">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Publish New Skill</h1>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Add proof to get your skill AI-verified and visible to the community
              </p>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-8 sm:p-10 mb-6 card-shadow">
          <div className="flex items-center gap-2 mb-6">
            <div className="flex h-7 w-7 items-center justify-center rounded-full gradient-bg text-white text-xs font-bold">1</div>
            <h2 className="text-lg font-semibold">Skill Details</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Skill Name *</label>
              <input
                className="w-full h-11 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/60 px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] transition-shadow"
                placeholder="e.g. React, Python, UI/UX Design"
                value={skillName}
                onChange={(e) => { setSkillName(e.target.value); setAuthResult(null) }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Category</label>
              <input
                className="w-full h-11 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/60 px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] transition-shadow"
                placeholder="e.g. Programming, Design, Music"
                value={skillCategory}
                onChange={(e) => setSkillCategory(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Description</label>
              <textarea
                className="w-full min-h-[100px] rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/60 p-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] transition-shadow"
                placeholder="Describe what you can teach, your experience level, and what students will learn..."
                value={skillDescription}
                onChange={(e) => setSkillDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-8 sm:p-10 mb-6 card-shadow">
          <div className="flex items-center gap-2 mb-6">
            <div className="flex h-7 w-7 items-center justify-center rounded-full gradient-bg text-white text-xs font-bold">2</div>
            <h2 className="text-lg font-semibold">Proof & Authentication</h2>
            <span className="text-xs text-[hsl(var(--muted-foreground))] ml-1">(required for verification)</span>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Award className="h-4 w-4 text-[hsl(var(--accent))]" />
                <span className="text-sm font-medium">Certifications</span>
              </div>
              <div className="flex gap-2 mb-2">
                <input id={certTitleKey} placeholder="Certificate title" className="flex-1 h-10 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/60 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]" />
                <input id={certIssuerKey} placeholder="Issuer" className="flex-1 h-10 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/60 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]" />
                <Button variant="outline" size="sm" onClick={addCert} type="button" className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {certs.length > 0 && (
                <div className="space-y-1.5 mt-2">
                  {certs.map((c, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#0d0b18]/50 border border-[hsl(var(--border))]">
                      <div className="flex items-center gap-2">
                        <Award className="h-3.5 w-3.5 text-[hsl(var(--accent))]" />
                        <span className="text-sm">{c.title}</span>
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">— {c.issuer}</span>
                      </div>
                      <button onClick={() => removeCert(i)} className="cursor-pointer">
                        <X className="h-3.5 w-3.5 text-red-400 hover:text-red-500 transition-colors" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {certs.length === 0 && (
                <p className="text-xs text-[hsl(var(--muted-foreground))] italic">Add certificates to boost your verification score</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <CirclePlay className="h-4 w-4 text-[hsl(var(--secondary))]" />
                <span className="text-sm font-medium">Demo Video URL</span>
              </div>
              <input
                className="w-full h-11 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/60 px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] transition-shadow"
                placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
              />
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">A short demo of your skill in action</p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Link2 className="h-4 w-4 text-[hsl(var(--primary))]" />
                <span className="text-sm font-medium">GitHub & Portfolio Links</span>
              </div>
              <div className="flex gap-2 mb-2">
                <input id={githubKey} placeholder="https://github.com/your-profile" className="flex-1 h-10 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/60 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]" />
                <Button variant="outline" size="sm" onClick={addGithub} type="button" className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {githubLinks.length > 0 && (
                <div className="space-y-1.5 mt-2">
                  {githubLinks.map((link, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#0d0b18]/50 border border-[hsl(var(--border))]">
                      <div className="flex items-center gap-2">
                        <Link2 className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                        <span className="text-sm truncate max-w-[350px]">{link}</span>
                      </div>
                      <button onClick={() => removeGithub(i)} className="cursor-pointer">
                        <X className="h-3.5 w-3.5 text-red-400 hover:text-red-500 transition-colors" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {githubLinks.length === 0 && (
                <p className="text-xs text-[hsl(var(--muted-foreground))] italic">Share your GitHub repos or portfolio links</p>
              )}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-8 sm:p-10 mb-6 card-shadow">
          <div className="flex items-center gap-2 mb-6">
            <div className="flex h-7 w-7 items-center justify-center rounded-full gradient-bg text-white text-xs font-bold">3</div>
            <h2 className="text-lg font-semibold">AI Verification</h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Our AI will review your proof materials and score your skill. A score of 50+ is required for verification.
            </p>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/20 text-sm text-[hsl(var(--destructive))]">
                <CircleAlert className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              onClick={handleAuthenticate}
              disabled={!canAuthenticate || checking}
              className="w-full sm:w-auto"
            >
              {checking ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Authenticate Skill
                </>
              )}
            </Button>

            {authResult && (
              <div className="fade-in-up mt-4">
                <div className={`rounded-2xl p-6 border ${
                  authResult.passed
                    ? "bg-[hsl(170,70%,38%)]/10 border-[hsl(170,70%,38%)]/30"
                    : "bg-[hsl(40,85%,50%)]/10 border-[hsl(40,85%,50%)]/30"
                }`}>
                  <div className="flex items-center gap-3 mb-4">
                    {authResult.passed ? (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(170,70%,38%)]/20">
                        <CheckCircle2 className="h-6 w-6 text-[hsl(170,70%,38%)]" />
                      </div>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(40,85%,50%)]/20">
                        <CircleAlert className="h-6 w-6 text-[hsl(40,85%,50%)]" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-base">
                        {authResult.passed ? "Verification Passed!" : "Verification Incomplete"}
                      </h3>
                      <p className="text-sm text-[hsl(var(--muted-foreground))]">
                        Score: {authResult.score}/90
                      </p>
                    </div>
                    <div className="ml-auto">
                      <div className="flex items-center gap-1">
                        <div className="h-2 w-24 rounded-full bg-[#0d0b18]/60 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              authResult.passed ? "gradient-bg" : "bg-amber-400"
                            }`}
                            style={{ width: `${Math.min(100, (authResult.score / 90) * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{Math.round((authResult.score / 90) * 100)}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {authResult.details.map((d, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        {d.startsWith("✅") ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                        ) : (
                          <CircleAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        )}
                        <span>{d.replace(/^[✅⚠️]\s*/, "")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 justify-end">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={handlePublish}
            disabled={saving || !canAuthenticate}
            className="hover-lift"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                {authResult ? "Publish Skill" : "Skip & Publish"}
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  )
}
