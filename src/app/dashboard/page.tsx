"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { store } from "@/lib/store"
import type { User, Notification, ConnectionRequest } from "@/types"
import { isSkillVerified } from "@/types"
import { getLevel } from "@/lib/points"
import { generateId, timeAgo } from "@/lib/utils"
import Link from "next/link"
import {
  Users,
  Award,
  Bell,
  MessageSquare,
  TrendingUp,
  Star,
  ChevronRight,
  BookOpen,
  Check,
  X,
  Shield,
  Clock,
  UserCheck,
  LogIn,
  Sparkles,
  Quote,
} from "lucide-react"

const quotes = [
  { text: "Learn together, grow together, develop your skills together.", author: "SkillSwap" },
  { text: "A single skill shared is a world of knowledge multiplied.", author: "SkillSwap" },
  { text: "The best teachers are those who never stop being students.", author: "SkillSwap" },
  { text: "Your knowledge is my opportunity; my skill is your advantage.", author: "SkillSwap" },
  { text: "Together we rise — one lesson, one connection, one skill at a time.", author: "SkillSwap" },
  { text: "The smartest investment you can make is in someone else's potential.", author: "SkillSwap" },
  { text: "Education is not the filling of a pail, but the lighting of a fire — and together we burn brighter.", author: "SkillSwap" },
  { text: "When you teach, two people learn.", author: "SkillSwap" },
  { text: "Every expert was once a beginner who found a mentor.", author: "SkillSwap" },
  { text: "SkillSwap is more than exchange — it's a community of growth.", author: "SkillSwap" },
  { text: "No one knows everything, but everyone knows something worth sharing.", author: "SkillSwap" },
  { text: "Your next great opportunity starts with the skill you share today.", author: "SkillSwap" },
]

function getDailyQuote() {
  const day = new Date().getDate()
  return quotes[day % quotes.length]
}

export default function DashboardPage() {
  const { user, status, loginAs } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<User | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [topMentors, setTopMentors] = useState<User[]>([])
  const [pendingRequests, setPendingRequests] = useState<ConnectionRequest[]>([])
  const [showAllNotifs, setShowAllNotifs] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
  }, [status, router])

  const loadData = () => {
    if (user?.id) {
      const u = store.getUser(user.id)
      setProfile(u || null)
      if (u) {
        setNotifications(store.getNotifications(u.id).slice(0, 10))
        setPendingRequests(store.getRequests().filter((r) => r.toUserId === u.id && r.status === "pending"))
        const all = store.getUsers()
        const verified = all
          .filter((u2) => u2.role !== "learner" && u2.id !== user.id && u2.skills.some(isSkillVerified))
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 5)
        setTopMentors(verified)
      }
    }
  }

  useEffect(() => { loadData() }, [user])

  if (status === "loading" || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="h-8 w-8 mx-auto rounded-full gradient-bg mb-4" />
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const handleAcceptRequest = (req: ConnectionRequest) => {
    store.updateRequest(req.id, { status: "accepted" })
    const convos = store.getConversations()
    let convId = generateId()
    const existing = convos.find((c) =>
      c.participants.includes(req.fromUserId) && c.participants.includes(req.toUserId)
    )
    if (existing) {
      convId = existing.id
    } else {
      store.setConversations([
        ...convos,
        { id: convId, participants: [req.fromUserId, req.toUserId], lastMessage: "You are now connected!", lastMessageAt: new Date().toISOString() },
      ])
    }
    store.addNotification(req.fromUserId, {
      id: generateId(), userId: req.fromUserId, type: "accept",
      message: `${profile.name} accepted your connection request! Start learning now.`,
      read: false, link: `/session/${convId}`, createdAt: new Date().toISOString(),
    })
    router.push(`/session/${convId}`)
  }

  const handleDeclineRequest = (req: ConnectionRequest) => {
    store.updateRequest(req.id, { status: "declined" })
    store.addNotification(req.fromUserId, {
      id: generateId(), userId: req.fromUserId, type: "request",
      message: `${profile.name} declined your connection request.`,
      read: false, link: `/profile/${req.toUserId}`, createdAt: new Date().toISOString(),
    })
    loadData()
  }

  const level = getLevel(profile.creditPoints)
  const displayNotifs = showAllNotifs ? notifications : notifications.slice(0, 4)

  return (
    <div className="min-h-screen gradient-subtle">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-bg text-white">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                Welcome back, {profile.name.split(" ")[0]}!
              </h1>
              <p className="text-[hsl(var(--muted-foreground))] text-sm mt-0.5">
                {profile.role === "learner"
                  ? "Keep learning and growing. New mentors are waiting for you."
                  : "Your expertise matters. Keep inspiring others."}
              </p>
            </div>
          </div>
          <Link href="/search">
            <Button variant="primary" className="hover-lift btn-shine pulse-ring">
              <Users className="h-4 w-4 mr-2" />
              Find People
            </Button>
          </Link>
        </div>

        <div className="mb-6 section-in">
          <Card className="card-shadow border border-[hsl(var(--border))] bg-gradient-to-r from-[hsl(270,65%,45%)]/15 via-[hsl(185,75%,42%)]/10 to-[hsl(200,80%,55%)]/10">
            <CardContent className="p-5 flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(270,65%,45%)]/20 shrink-0 floating">
                <Quote className="h-5 w-5 text-[hsl(270,65%,50%)]" />
              </div>
              <div>
                <p className="text-base font-medium italic leading-relaxed text-[hsl(var(--foreground))]/80">&ldquo;{getDailyQuote().text}&rdquo;</p>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1.5">&mdash; {getDailyQuote().author}</p>
              </div>
              </CardContent>
            </Card>
          </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="stagger-1">
            <Card className="card-shadow border-0 tilt-card">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[hsl(var(--primary))]/10 pulse-glow">
                  <Award className="h-6 w-6 text-[hsl(var(--primary))]" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile.creditPoints}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Credit Points</p>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="stagger-2">
            <Card className="card-shadow border-0 tilt-card">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[hsl(var(--accent))]/10 pulse-glow">
                  <Star className="h-6 w-6 text-[hsl(var(--accent))]" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile.rating.toFixed(1)}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Rating</p>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="stagger-3">
            <Card className="card-shadow border-0 tilt-card">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[hsl(var(--secondary))]/10 pulse-glow">
                  <BookOpen className="h-6 w-6 text-[hsl(var(--secondary))]" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile.skills.length}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Skills Offered</p>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="stagger-4">
            <Card className="card-shadow border-0 tilt-card">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[hsl(var(--accent))]/10 pulse-glow">
                  <TrendingUp className="h-6 w-6 text-[hsl(var(--accent))]" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{level.title}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Level {level.level}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {pendingRequests.length > 0 && (
              <div className="stagger-5">
              <Card className="card-shadow border-0 card-border-glow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-[hsl(var(--secondary))]" />
                    Connection Requests
                    <Badge variant="destructive" className="ml-1">{pendingRequests.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {pendingRequests.map((req) => {
                    const fromUser = store.getUser(req.fromUserId)
                    if (!fromUser) return null
                    return (
                      <div key={req.id} className="flex items-center justify-between p-4 rounded-xl bg-[hsl(var(--muted))]">
                        <div className="flex items-center gap-3">
                          <Avatar fallback={fromUser.name.charAt(0)} size="md" />
                          <div>
                            <p className="text-sm font-medium">{fromUser.name}</p>
                            <p className="text-xs text-[hsl(var(--muted-foreground))]">{req.message}</p>
                            <div className="flex gap-1.5 mt-1">
                              {fromUser.skills.slice(0, 2).map((s) => (
                                <Badge key={s.name} className="text-[9px]">{s.name}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Link href={`/profile/${fromUser.id}`}>
                            <Button variant="ghost" size="sm">View</Button>
                          </Link>
                          <Button variant="primary" size="sm" onClick={() => handleAcceptRequest(req)} className="hover-lift btn-shine pulse-ring">
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeclineRequest(req)} className="click-bounce">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
              </div>
            )}

            <div className="stagger-6">
            <Card className="card-shadow border-0 tilt-card">
              <CardHeader>
                <CardTitle>Your Profile Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-4">
                  <Avatar size="xl" fallback={profile.name.charAt(0)} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-semibold">{profile.name}</h3>
                      <Badge variant="primary" className="capitalize">{profile.role}</Badge>
                      {profile.skills.some(isSkillVerified) && (
                        <Badge variant="success"><Shield className="h-3 w-3 mr-1" />Verified</Badge>
                      )}
                    </div>
                    <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{profile.bio}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {profile.skills.map((s) => (
                        <Badge key={s.name}>{s.name}</Badge>
                      ))}
                    </div>
                    {profile.skillsWanted.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Want to learn:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {profile.skillsWanted.map((s) => (
                            <Badge key={s.name} variant="success">{s.name}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="flex gap-2">
                  <Link href="/profile/edit">
                    <Button variant="outline" size="sm">Edit Profile</Button>
                  </Link>
                  <Link href="/profile/publish">
                    <Button variant="primary" size="sm" className="hover-lift">
                      <Sparkles className="h-3.5 w-3.5 mr-1" />
                      Publish Skill
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          </div>

          <div className="space-y-6">
            <div className="stagger-7">
            <Card className="card-shadow border-0 tilt-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Award className="h-4 w-4 text-[hsl(var(--accent))]" />
                  Top Mentors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {topMentors.length === 0 && (
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">No verified mentors yet</p>
                )}
                {topMentors.map((mentor, i) => (
                  <Link
                    key={mentor.id}
                    href={`/profile/${mentor.id}`}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[hsl(var(--muted))] transition-colors"
                  >
                    <span className={`text-sm font-bold w-6 ${i === 0 ? "text-[hsl(var(--accent))]" : i === 1 ? "text-[hsl(var(--secondary))]" : i === 2 ? "text-[hsl(var(--primary))]" : "text-[hsl(var(--muted-foreground))]"}`}>
                      #{i + 1}
                    </span>
                    <Avatar size="sm" fallback={mentor.name.charAt(0)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{mentor.name}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          <Star className="h-3 w-3 text-[hsl(var(--accent))] fill-[hsl(var(--accent))]" />
                          <span className="text-xs font-medium">{mentor.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-[10px] text-[hsl(var(--muted-foreground))]">{mentor.reviewCount} reviews</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                  </Link>
                ))}
                {topMentors.length > 0 && (
                  <Link href="/leaderboard">
                    <Button variant="ghost" size="sm" className="w-full mt-1">View All Mentors</Button>
                  </Link>
                )}
              </CardContent>
            </Card>
            </div>

            <div className="stagger-8">
            <Card className="card-shadow border-0 tilt-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Bell className="h-4 w-4 text-[hsl(var(--secondary))]" />
                    Notifications
                    {notifications.filter((n) => !n.read).length > 0 && (
                      <Badge variant="destructive" className="text-[9px]">{notifications.filter((n) => !n.read).length}</Badge>
                    )}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                {displayNotifs.length === 0 && (
                  <p className="text-sm text-[hsl(var(--muted-foreground))] p-2">No notifications</p>
                )}
                {displayNotifs.map((n) => (
                  <Link
                    key={n.id}
                    href={n.link}
                    className={`flex items-start gap-3 p-2.5 rounded-lg text-sm transition-colors ${
                      !n.read ? "bg-[hsl(var(--primary))]/5" : "hover:bg-[hsl(var(--muted))]"
                    }`}
                  >
                    <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${!n.read ? "bg-[hsl(var(--primary))]" : "bg-transparent"}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs ${!n.read ? "font-medium" : "text-[hsl(var(--muted-foreground))]"}`}>{n.message}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3 text-[hsl(var(--muted-foreground))]" />
                        <span className="text-[10px] text-[hsl(var(--muted-foreground))]">{timeAgo(n.createdAt)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
                {notifications.length > 4 && (
                  <button
                    onClick={() => setShowAllNotifs(!showAllNotifs)}
                    className="w-full text-xs text-[hsl(var(--primary))] hover:underline pt-2 cursor-pointer"
                  >
                    {showAllNotifs ? "Show Less" : `View All (${notifications.length})`}
                  </button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
        </div>
      </main>
    </div>
  )
}
