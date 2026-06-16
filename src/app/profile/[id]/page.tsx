"use client"

import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { store } from "@/lib/store"
import { getLevel } from "@/lib/points"
import { generateId } from "@/lib/utils"
import type { User, ConnectionRequest, Skill } from "@/types"
import { isSkillVerified } from "@/types"
import {
  Star,
  Award,
  BookOpen,
  CirclePlay,
  ExternalLink,
  Link2,
  Send,
  Shield,
  BadgeCheck,
  File,
  Clock,
  ChevronDown,
  ChevronUp,
  Plus,
  LogIn,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  X,
} from "lucide-react"

export default function ProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { user: authUser, loginAs } = useAuth()
  const [profileUser, setProfileUser] = useState<User | null>(null)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [message, setMessage] = useState("")
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [expandedSkills, setExpandedSkills] = useState<Set<string>>(new Set())

  const [incomingRequest, setIncomingRequest] = useState<ConnectionRequest | null>(null)
  const [outgoingRequest, setOutgoingRequest] = useState<ConnectionRequest | null>(null)
  const [connected, setConnected] = useState(false)
  const [connectionConvId, setConnectionConvId] = useState<string | null>(null)

  useEffect(() => {
    const id = params.id as string
    const pu = store.getUser(id)
    setProfileUser(pu || null)
    if (authUser?.id) {
      const uid = authUser.id
      setCurrentUser(store.getUser(uid) || null)
      const allReqs = store.getRequests()
      const inReq = allReqs.find(
        (r) => r.toUserId === uid && r.fromUserId === id && r.status === "pending"
      ) || null
      const outReq = allReqs.find(
        (r) => r.fromUserId === uid && r.toUserId === id && r.status === "pending"
      ) || null
      const acceptedReq = allReqs.find(
        (r) =>
          ((r.fromUserId === uid && r.toUserId === id) || (r.fromUserId === id && r.toUserId === uid)) &&
          r.status === "accepted"
      )
      setIncomingRequest(inReq)
      setOutgoingRequest(outReq)
      setConnected(!!acceptedReq)
      if (acceptedReq) {
        const conv = store.getConversations().find((c) =>
          c.participants.includes(uid) && c.participants.includes(id)
        )
        setConnectionConvId(conv?.id || null)
      }
    }
  }, [params.id, authUser])

  if (!profileUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[hsl(var(--muted-foreground))]">User not found</p>
      </div>
    )
  }

  const level = getLevel(profileUser.creditPoints)
  const isOwnProfile = authUser?.id === profileUser.id
  const resources = store.getResourcesByUser(profileUser.id)

  const handleSendRequest = () => {
    if (!authUser?.id || !message.trim()) return
    store.addRequest({
      id: generateId(),
      fromUserId: authUser.id,
      toUserId: profileUser.id,
      message,
      status: "pending",
      createdAt: new Date().toISOString(),
    })
    store.addNotification(profileUser.id, {
      id: generateId(),
      userId: profileUser.id,
      type: "request",
      message: `${currentUser?.name || "Someone"} wants to connect and learn from you!`,
      read: false,
      link: `/profile/${authUser.id}`,
      createdAt: new Date().toISOString(),
    })
    setOutgoingRequest(store.getRequests().find(
      (r) => r.fromUserId === authUser.id && r.toUserId === profileUser.id
    ) || null)
  }

  const handleAcceptRequest = () => {
    if (!authUser?.id) return
    const req = store.getRequests().find(
      (r) => r.toUserId === authUser.id && r.fromUserId === profileUser.id
    )
    if (req) {
      store.updateRequest(req.id, { status: "accepted" })
      setConnected(true)

      const convos = store.getConversations()
      let convId: string | null = null
      const existing = convos.find((c) =>
        c.participants.includes(authUser.id) &&
        c.participants.includes(profileUser.id)
      )
      if (!existing) {
        convId = generateId()
        store.setConversations([
          ...convos,
          {
            id: convId,
            participants: [authUser.id, profileUser.id],
            lastMessage: "You are now connected!",
            lastMessageAt: new Date().toISOString(),
          },
        ])
      } else {
        convId = existing.id
      }
      setConnectionConvId(convId)

      store.addNotification(profileUser.id, {
        id: generateId(),
        userId: profileUser.id,
        type: "accept",
        message: `${currentUser?.name || "Your request"} was accepted! Start learning now.`,
        read: false,
        link: convId ? `/session/${convId}` : `/chat/${authUser.id}`,
        createdAt: new Date().toISOString(),
      })

      if (convId) {
        router.push(`/session/${convId}`)
      }
    }
  }

  const handleSwitchAndAccept = () => {
    if (!profileUser) return
    loginAs(profileUser.id)
  }

  return (
    <div className="min-h-screen gradient-subtle">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <div className="section-in">
        <Card className="mb-6 card-shadow border-0 tilt-card">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="relative">
                <Avatar size="xl" src={profileUser.avatar} fallback={profileUser.name.charAt(0)} />
                {profileUser.skills.some(isSkillVerified) && (
                  <div className="absolute -bottom-1 -right-1 bg-[#0d0b18] rounded-full p-0.5 pulse-ring">
                    <BadgeCheck className="h-5 w-5 text-[hsl(var(--secondary))]" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold">{profileUser.name}</h1>
                  <Badge variant="primary" className="capitalize">{profileUser.role}</Badge>
                  {(() => {
                    const verifiedCount = profileUser.skills.filter(isSkillVerified).length
                    if (verifiedCount > 0) {
                      return (
                        <Badge variant="success">
                          <Shield className="h-3 w-3 mr-1" />
                          {verifiedCount} Verified
                        </Badge>
                      )
                    }
                    if (profileUser.skills.length > 0) {
                      return <Badge variant="warning">Unverified</Badge>
                    }
                    return null
                  })()}
                </div>
                <p className="text-[hsl(var(--muted-foreground))]">{profileUser.bio}</p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-[hsl(var(--accent))] fill-[hsl(var(--accent))]" />
                    <span className="font-medium">{profileUser.rating.toFixed(1)}</span>
                    <span className="text-xs text-[hsl(var(--muted-foreground))]">
                      ({profileUser.reviewCount} reviews)
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="h-4 w-4 text-[hsl(var(--secondary))]" />
                    <span className="text-sm">{level.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="h-4 w-4 text-[hsl(var(--primary))]" />
                    <span className="text-sm">{profileUser.creditPoints} pts</span>
                  </div>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex flex-wrap gap-3">
              {isOwnProfile && (
                <Button variant="primary" onClick={() => router.push("/profile/publish")} className="hover-lift">
                  <Plus className="h-4 w-4 mr-2" />
                  Publish New Skill
                </Button>
              )}
              {incomingRequest && !connected && (
                <Button variant="primary" onClick={handleAcceptRequest} className="hover-lift btn-shine pulse-ring">
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Accept Request
                </Button>
              )}
              {!isOwnProfile && !incomingRequest && !outgoingRequest && !connected && (
                <Button variant="primary" onClick={() => setShowRequestModal(true)} className="hover-lift btn-shine pulse-ring">
                  <Send className="h-4 w-4 mr-2" />
                  Connect with {profileUser.name.split(" ")[0]}
                </Button>
              )}
              {outgoingRequest && !connected && (
                <Button variant="outline" disabled>
                  <Send className="h-4 w-4 mr-2" />
                  Request Sent (Pending)
                </Button>
              )}
              {connected && connectionConvId && (
                <Button variant="primary" onClick={() => router.push(`/session/${connectionConvId}`)} className="hover-lift">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Go to Session
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6 section-in">
            <Card className="card-shadow border-0 tilt-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[hsl(var(--secondary))]" />
                  Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-medium text-[hsl(var(--muted-foreground))] mb-2">Teaches:</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {profileUser.skills.map((s) => {
                    const verified = isSkillVerified(s)
                    return (
                      <div key={s.id || s.name} className="relative group">
                        <div className="flex items-center gap-1">
                          <Badge className={verified ? "pr-1 border-[hsl(var(--secondary))]/30" : ""}>
                            {s.name}
                            {verified ? (
                              <Shield className="h-3 w-3 ml-1 text-[hsl(var(--secondary))]" />
                            ) : (
                              <span className="ml-1 text-[10px] opacity-60">(pending)</span>
                            )}
                          </Badge>
                          {s.certifications.length > 0 || s.demoVideoUrl || s.githubLinks.length > 0 ? (
                            <button
                              onClick={() => {
                                const key = s.id || s.name
                                setExpandedSkills((prev) => {
                                  const next = new Set(prev)
                                  if (next.has(key)) next.delete(key); else next.add(key)
                                  return next
                                })
                              }}
                              className="cursor-pointer"
                            >
                              {expandedSkills.has(s.id || s.name) ? (
                                <ChevronUp className="h-3 w-3 text-[hsl(var(--muted-foreground))]" />
                              ) : (
                                <ChevronDown className="h-3 w-3 text-[hsl(var(--muted-foreground))]" />
                              )}
                            </button>
                          ) : null}
                        </div>
                        {expandedSkills.has(s.id || s.name) && (
                          <div className="mt-2 mb-3 p-3 rounded-lg bg-[hsl(var(--muted))]/50 space-y-2 text-xs">
                            {s.certifications.map((c) => (
                              <div key={c.id} className="flex items-center gap-1">
                                <Award className="h-3 w-3 text-[hsl(var(--accent))] shrink-0" />
                                <span>{c.title} — {c.issuer}</span>
                              </div>
                            ))}
                            {s.demoVideoUrl && (
                              <a href={s.demoVideoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[hsl(var(--primary))] hover:underline">
                                <CirclePlay className="h-3 w-3" />
                                Demo Video
                              </a>
                            )}
                            {s.githubLinks.map((link, i) => (
                              <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[hsl(var(--primary))] hover:underline truncate">
                                <ExternalLink className="h-3 w-3 shrink-0" />
                                {link.replace(/https?:\/\//, "").slice(0, 35)}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                  {profileUser.skills.length === 0 && (
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">No skills listed</p>
                  )}
                </div>
                <p className="text-sm font-medium text-[hsl(var(--muted-foreground))] mb-2">Wants to learn:</p>
                <div className="flex flex-wrap gap-2">
                  {profileUser.skillsWanted.map((s) => (
                    <Badge key={s.name} variant="success">{s.name}</Badge>
                  ))}
                  {profileUser.skillsWanted.length === 0 && (
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">Not specified</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow border-0 tilt-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-[hsl(var(--accent))]" />
                  Reviews ({profileUser.reviewCount})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profileUser.reviews.length === 0 && (
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">No reviews yet</p>
                )}
                {profileUser.reviews.map((review) => (
                  <div key={review.id} className="p-3 rounded-lg bg-[hsl(var(--muted))]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{review.fromUserName}</span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < review.rating
                                ? "text-[hsl(var(--accent))] fill-[hsl(var(--accent))]"
                                : "text-[hsl(var(--muted-foreground))]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">{review.comment}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {resources.length > 0 && (
              <Card className="card-shadow border-0 tilt-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <File className="h-5 w-5 text-[hsl(var(--secondary))]" />
                    Shared Resources
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {resources.map((r) => (
                    <a
                      key={r.id}
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-2 rounded-md hover:bg-[hsl(var(--muted))] transition-colors"
                    >
                      <Link2 className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                      <div>
                        <p className="text-sm font-medium">{r.title}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{r.description}</p>
                      </div>
                    </a>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="card-shadow border-0 tilt-card">
              <CardHeader>
                <CardTitle className="text-sm">Certifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(() => {
                  const allCerts = profileUser.skills.flatMap((s) => s.certifications)
                  if (allCerts.length === 0) {
                    return <p className="text-sm text-[hsl(var(--muted-foreground))]">None listed</p>
                  }
                  return allCerts.map((cert) => (
                    <div key={cert.id} className="flex items-start gap-2">
                      <Award className="h-4 w-4 text-[hsl(var(--accent))] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{cert.title}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{cert.issuer}</p>
                      </div>
                    </div>
                  ))
                })()}
              </CardContent>
            </Card>

            {(() => {
              const demoUrls = profileUser.skills.filter((s) => s.demoVideoUrl).map((s) => ({ name: s.name, url: s.demoVideoUrl }))
              if (demoUrls.length === 0) return null
              return (
                <Card className="card-shadow border-0">
                  <CardHeader>
                    <CardTitle className="text-sm">Demo Videos</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {demoUrls.map((d, i) => (
                      <a key={i} href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-[hsl(var(--primary))] hover:underline">
                        <CirclePlay className="h-4 w-4" />
                        {d.name}
                      </a>
                    ))}
                  </CardContent>
                </Card>
              )
            })()}

            {(() => {
              const allLinks = profileUser.skills.flatMap((s) => s.githubLinks)
              if (allLinks.length === 0) return null
              return (
                <Card className="card-shadow border-0">
                  <CardHeader>
                    <CardTitle className="text-sm">GitHub / Portfolio</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {allLinks.map((link, i) => (
                      <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-[hsl(var(--primary))] hover:underline">
                        <ExternalLink className="h-4 w-4" />
                        {link.replace(/https?:\/\//, "").slice(0, 30)}...
                      </a>
                    ))}
                  </CardContent>
                </Card>
              )
            })()}

            <Card className="card-shadow border-0">
              <CardHeader>
                <CardTitle className="text-sm">Member Since</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                  <span>{new Date(profileUser.createdAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        </div>
      </main>

      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <Card className="w-full max-w-2xl border-0 card-shadow scale-in">
            <CardHeader className="text-center border-b border-[hsl(var(--border))] pb-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Send className="h-5 w-5 text-[hsl(var(--primary))]" />
                <CardTitle>Connect with {profileUser.name.split(" ")[0]}</CardTitle>
              </div>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Send a request then switch to their account to accept
              </p>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid sm:grid-cols-2 divide-x divide-[hsl(var(--border))]">
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--primary))]/10">
                      <Avatar size="sm" fallback={currentUser?.name?.charAt(0) || "U"} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">You</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{currentUser?.name}</p>
                    </div>
                  </div>
                  {outgoingRequest ? (
                    <div className="flex flex-col items-center gap-3 py-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[hsl(var(--secondary))]/20">
                        <CheckCircle2 className="h-7 w-7 text-[hsl(var(--secondary))]" />
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-sm">Request Sent!</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">Now switch to {profileUser.name.split(" ")[0]}&apos;s account to accept</p>
                      </div>
                      <Button
                        variant="primary"
                        onClick={handleSwitchAndAccept}
                        className="w-full mt-2 hover-lift"
                      >
                        <LogIn className="h-4 w-4 mr-2" />
                        Switch to {profileUser.name.split(" ")[0]} &rarr;
                      </Button>
                    </div>
                  ) : (
                    <>
                      <textarea
                        className="w-full min-h-[100px] rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                        placeholder={`Hi ${profileUser.name}, I'd love to learn from you!`}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                      />
                      <Button variant="primary" onClick={handleSendRequest} disabled={!message.trim()} className="w-full hover-lift">
                        <Send className="h-4 w-4 mr-2" />
                        Send Request
                      </Button>
                    </>
                  )}
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--secondary))]/10">
                      <Avatar size="sm" fallback={profileUser.name.charAt(0)} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{profileUser.name.split(" ")[0]}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{profileUser.role}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      Switch to {profileUser.name.split(" ")[0]}&apos;s account to accept the request
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {profileUser.skills.slice(0, 3).map((s) => (
                        <Badge key={s.name} variant="primary" className="text-xs">{s.name}</Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Star className="h-3.5 w-3.5 text-[hsl(var(--accent))] fill-[hsl(var(--accent))]" />
                      <span className="font-medium">{profileUser.rating.toFixed(1)}</span>
                      <span className="text-xs text-[hsl(var(--muted-foreground))]}">({profileUser.reviewCount} reviews)</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleSwitchAndAccept}
                    className="w-full hover-lift border-[hsl(var(--primary))]/30 hover:bg-[hsl(var(--primary))]/10 hover:border-[hsl(var(--primary))]/60"
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    Switch to {profileUser.name.split(" ")[0]}
                  </Button>
                </div>
              </div>
            </CardContent>
            <div className="flex justify-end p-4 border-t border-[hsl(var(--border))]">
              <Button variant="ghost" onClick={() => setShowRequestModal(false)}>
                <X className="h-4 w-4 mr-2" />
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
