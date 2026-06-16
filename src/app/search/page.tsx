"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { store } from "@/lib/store"
import { searchUsers } from "@/lib/search"
import type { User } from "@/types"
import { isSkillVerified } from "@/types"
import { Search, Star, Filter, X, Shield, CirclePlay, Award, ChevronRight, Sparkles } from "lucide-react"
import Link from "next/link"

export default function SearchPage() {
  const { user: authUser, status } = useAuth()
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<User[]>([])
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"rating" | "skills" | "reviews">("rating")
  const [expandedUser, setExpandedUser] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated") {
      const all = store.getUsers().filter((u) => u.id !== authUser?.id)
      setResults(all)
    }
  }, [status, router, authUser])

  useEffect(() => {
    const all = store.getUsers().filter((u) => u.id !== authUser?.id)
    let filtered = query ? searchUsers(all, query) : all
    if (roleFilter !== "all") {
      filtered = filtered.filter((u) => u.role === roleFilter)
    }
    if (sortBy === "rating") {
      filtered.sort((a, b) => b.rating - a.rating)
    } else if (sortBy === "reviews") {
      filtered.sort((a, b) => b.reviewCount - a.reviewCount)
    } else if (sortBy === "skills") {
      filtered.sort((a, b) => b.skills.filter(isSkillVerified).length - a.skills.filter(isSkillVerified).length)
    }
    setResults(filtered)
  }, [query, roleFilter, sortBy, authUser])

  return (
    <div className="min-h-screen gradient-subtle">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <div className="mb-8">
          <div className="section-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg text-white floating">
              <Search className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Find People</h1>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Discover mentors, tutors, and skill swappers
              </p>
            </div>
          </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[hsl(var(--muted-foreground))]" />
              <input
                className="w-full h-11 pl-9 pr-8 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18]/80 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] shadow-sm"
                placeholder="Search by name, skill, or keyword..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer">
                  <X className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
            <div className="flex gap-1">
              {["all", "learner", "tutor", "swapper"].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize cursor-pointer ${
                    roleFilter === r
                      ? "gradient-bg text-white"
                      : "border border-[hsl(var(--border))] bg-[#0d0b18] hover:bg-[hsl(var(--muted))]"
                  }`}
                >
                  {r === "all" ? "All" : r}
                </button>
              ))}
            </div>
            <div className="w-px bg-[hsl(var(--border))] mx-1 hidden sm:block" />
            <div className="flex gap-1">
              {[
                { value: "rating", label: "Top Rated" },
                { value: "skills", label: "Most Skills" },
                { value: "reviews", label: "Most Reviews" },
              ].map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSortBy(s.value as typeof sortBy)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    sortBy === s.value
                      ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/20"
                      : "border border-[hsl(var(--border))] bg-[#0d0b18] hover:bg-[hsl(var(--muted))]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {results.length === 0 && (
            <Card className="border-0 card-shadow">
              <CardContent className="p-12 text-center">
                <Filter className="h-12 w-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
                <p className="text-[hsl(var(--muted-foreground))] font-medium">No users found</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Try adjusting your search or filters</p>
              </CardContent>
            </Card>
          )}
          {results.map((u, idx) => {
            const verifiedCount = u.skills.filter(isSkillVerified).length
            const expanded = expandedUser === u.id
            const staggerClass = `stagger-${Math.min(idx + 1, 8)}`
            return (
              <Card
                key={u.id}
                className={`border-0 card-shadow transition-all hover-lift cursor-pointer tilt-card ${staggerClass}`}
                onClick={() => setExpandedUser(expanded ? null : u.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Avatar size="lg" fallback={u.name.charAt(0)} />
                      {verifiedCount > 0 && (
                        <div className="absolute -bottom-1 -right-1 bg-[#0d0b18] rounded-full p-0.5 pulse-ring">
                          <Shield className="h-3.5 w-3.5 text-[hsl(var(--secondary))]" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-base">{u.name}</span>
                        <Badge variant="primary" className="capitalize text-[10px]">{u.role}</Badge>
                        {verifiedCount > 0 && (
                          <Badge variant="success" className="text-[10px]">
                            <Shield className="h-2.5 w-2.5 mr-0.5" />
                            {verifiedCount} Verified
                          </Badge>
                        )}
                        {u.skills.length > 0 && verifiedCount === 0 && (
                          <Badge variant="warning" className="text-[10px]">Pending</Badge>
                        )}
                      </div>
                      <p className="text-sm text-[hsl(var(--muted-foreground))] truncate mt-0.5">{u.bio}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-[hsl(var(--accent))] fill-[hsl(var(--accent))]" />
                          <span className="text-sm font-semibold">{u.rating.toFixed(1)}</span>
                          <span className="text-xs text-[hsl(var(--muted-foreground))]}">({u.reviewCount})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="h-3.5 w-3.5 text-[hsl(var(--secondary))]" />
                          <span className="text-xs text-[hsl(var(--muted-foreground))]}">{u.creditPoints} pts</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {u.skills.slice(0, 4).map((s) => (
                          <Badge key={s.name} variant={isSkillVerified(s) ? "success" : "default"} className="text-[10px]">
                            {s.name}
                            {isSkillVerified(s) && <Shield className="h-2.5 w-2.5 ml-0.5" />}
                          </Badge>
                        ))}
                        {u.skills.length > 4 && (
                          <Badge variant="outline" className="text-[10px]">+{u.skills.length - 4}</Badge>
                        )}
                      </div>
                    </div>
                    <Link href={`/profile/${u.id}`} onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm" className="shrink-0">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>

                  {expanded && (
                    <div className="mt-4 pt-4 border-t border-[hsl(var(--border))] fade-in-up">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-2 flex items-center gap-1">
                            <CirclePlay className="h-3 w-3" />
                            Demo Videos
                          </p>
                          {u.skills.filter((s) => s.demoVideoUrl).length > 0 ? (
                            <div className="space-y-1.5">
                              {u.skills.filter((s) => s.demoVideoUrl).map((s) => (
                                <a
                                  key={s.id || s.name}
                                  href={s.demoVideoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center gap-2 text-xs text-[hsl(var(--primary))] hover:underline"
                                >
                                  <CirclePlay className="h-3 w-3" />
                                  {s.name} Demo
                                </a>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-[hsl(var(--muted-foreground))]">No demo videos</p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-2 flex items-center gap-1">
                            <Award className="h-3 w-3" />
                            Certifications
                          </p>
                          {u.skills.flatMap((s) => s.certifications).length > 0 ? (
                            <div className="space-y-1">
                              {u.skills.flatMap((s) => s.certifications).slice(0, 3).map((c) => (
                                <p key={c.id} className="text-xs text-[hsl(var(--muted-foreground))]">
                                  {c.title}
                                </p>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-[hsl(var(--muted-foreground))]">No certifications</p>
                          )}
                        </div>
                      </div>
                      <Link href={`/profile/${u.id}`} onClick={(e) => e.stopPropagation()}>
                        <Button variant="primary" size="sm" className="w-full mt-3 hover-lift">
                          <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                          View Profile & Connect
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </main>
    </div>
  )
}
