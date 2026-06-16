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
import type { User } from "@/types"
import { isSkillVerified } from "@/types"
import { Star, Trophy, Award, TrendingUp, Medal } from "lucide-react"
import Link from "next/link"

export default function LeaderboardPage() {
  const { user: authUser, status } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [tab, setTab] = useState<"rating" | "points">("rating")

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated") {
      const all = store.getUsers()
      if (tab === "rating") {
        setUsers(all.filter((u) => u.role !== "learner" && u.skills.some(isSkillVerified)).sort((a, b) => b.rating - a.rating))
      } else {
        setUsers(all.filter((u) => u.creditPoints > 0).sort((a, b) => b.creditPoints - a.creditPoints))
      }
    }
  }, [status, router, tab])

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text">Leaderboard</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">
            Top mentors and contributors in the SkillSwap community
          </p>
        </div>

        <div className="flex justify-center gap-2 mb-8">
          <Button
            variant={tab === "rating" ? "primary" : "outline"}
            size="sm"
            onClick={() => setTab("rating")}
          >
            <Star className="h-4 w-4 mr-2" />
            Top Rated
          </Button>
          <Button
            variant={tab === "points" ? "primary" : "outline"}
            size="sm"
            onClick={() => setTab("points")}
          >
            <Award className="h-4 w-4 mr-2" />
            Most Points
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {users.length === 0 && (
              <div className="text-center py-12">
                <Trophy className="h-12 w-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
                <p className="text-[hsl(var(--muted-foreground))]">No ranked users yet</p>
              </div>
            )}
            {users.map((u, i) => {
              const isMe = authUser?.id === u.id
              return (
                <Link
                  key={u.id}
                  href={`/profile/${u.id}`}
                  className={`flex items-center gap-4 p-4 hover:bg-[hsl(var(--secondary))] transition-colors ${
                    i > 0 ? "border-t border-[hsl(var(--border))]" : ""
                  } ${isMe ? "bg-[hsl(var(--primary))]/10" : ""}`}
                >
                  <div className="flex items-center justify-center w-8">
                    {i === 0 ? (
                      <Medal className="h-6 w-6 text-yellow-500" />
                    ) : i === 1 ? (
                      <Medal className="h-6 w-6 text-gray-400" />
                    ) : i === 2 ? (
                      <Medal className="h-6 w-6 text-orange-500" />
                    ) : (
                      <span className="text-sm font-bold text-[hsl(var(--muted-foreground))]">#{i + 1}</span>
                    )}
                  </div>
                  <Avatar size="md" fallback={u.name.charAt(0)} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{u.name}</span>
                      {isMe && <Badge variant="outline" className="text-[10px]">You</Badge>}
                      {u.rating >= 4.5 && (
                        <Badge variant="success" className="text-[10px]">
                          <TrendingUp className="h-3 w-3 mr-0.5" />
                          Top Mentor
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
                      {tab === "rating" ? (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                          {u.rating.toFixed(1)} ({u.reviewCount} reviews)
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Award className="h-3 w-3 text-[hsl(var(--accent))]" />
                          {u.creditPoints} points
                        </span>
                      )}
                      <span className="capitalize">{u.role}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 max-w-[200px]">
                    {u.skills.slice(0, 2).map((s) => (
                      <Badge key={s.name} variant="default">{s.name}</Badge>
                    ))}
                    {u.skills.length > 2 && (
                      <Badge variant="outline">+{u.skills.length - 2}</Badge>
                    )}
                  </div>
                </Link>
              )
            })}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
