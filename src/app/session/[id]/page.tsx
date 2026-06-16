"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { store } from "@/lib/store"
import { generateId, timeAgo } from "@/lib/utils"
import type { User, Conversation, Message } from "@/types"
import {
  Video,
  MessageSquare,
  BookOpen,
  CirclePlay,
  FileText,
  Link2,
  CheckCircle2,
  ChevronRight,
  Send,
  Phone,
  GraduationCap,
  Star,
  PlayCircle,
} from "lucide-react"
import Link from "next/link"

interface CourseModule {
  id: string
  title: string
  duration: string
  videoUrl: string
  completed: boolean
}

interface StaticCourse {
  skill: string
  modules: CourseModule[]
}

const staticCourses: StaticCourse[] = [
  {
    skill: "React",
    modules: [
      { id: "r1", title: "React Fundamentals & JSX", duration: "15 min", videoUrl: "https://www.youtube.com/embed/w7ejDZ8SWv8", completed: false },
      { id: "r2", title: "Components & Props", duration: "20 min", videoUrl: "https://www.youtube.com/embed/Ke90Tje7VM0", completed: false },
      { id: "r3", title: "State & Lifecycle", duration: "18 min", videoUrl: "https://www.youtube.com/embed/O6P86uwfdR0", completed: false },
      { id: "r4", title: "Hooks Deep Dive", duration: "25 min", videoUrl: "https://www.youtube.com/embed/mxK8b99iJTg", completed: false },
    ],
  },
  {
    skill: "Python",
    modules: [
      { id: "p1", title: "Python Basics & Syntax", duration: "20 min", videoUrl: "https://www.youtube.com/embed/rfscVS0vtbw", completed: false },
      { id: "p2", title: "Functions & Modules", duration: "22 min", videoUrl: "https://www.youtube.com/embed/N4mEzFDjbtA", completed: false },
      { id: "p3", title: "Data Structures", duration: "25 min", videoUrl: "https://www.youtube.com/embed/R-HLU9Fl5ug", completed: false },
      { id: "p4", title: "OOP in Python", duration: "30 min", videoUrl: "https://www.youtube.com/embed/Ej_02ICOIgs", completed: false },
    ],
  },
  {
    skill: "UI/UX",
    modules: [
      { id: "u1", title: "Design Principles", duration: "15 min", videoUrl: "https://www.youtube.com/embed/c9Wg6CbYlJw", completed: false },
      { id: "u2", title: "User Research Methods", duration: "20 min", videoUrl: "https://www.youtube.com/embed/mqql7o9w48s", completed: false },
      { id: "u3", title: "Wireframing & Prototyping", duration: "18 min", videoUrl: "https://www.youtube.com/embed/qnW1uoUEJ6M", completed: false },
      { id: "u4", title: "Visual Design & UI Patterns", duration: "22 min", videoUrl: "https://www.youtube.com/embed/ZYx3w8vQd5I", completed: false },
    ],
  },
  {
    skill: "JavaScript",
    modules: [
      { id: "j1", title: "JS Fundamentals", duration: "20 min", videoUrl: "https://www.youtube.com/embed/W6NZfCO5SIk", completed: false },
      { id: "j2", title: "DOM Manipulation", duration: "18 min", videoUrl: "https://www.youtube.com/embed/0ik6X4DJKCc", completed: false },
      { id: "j3", title: "Async JavaScript", duration: "25 min", videoUrl: "https://www.youtube.com/embed/ZYb_ZU8LNxs", completed: false },
      { id: "j4", title: "ES6+ Features", duration: "22 min", videoUrl: "https://www.youtube.com/embed/NCwa_xi0Uuc", completed: false },
    ],
  },
  {
    skill: "Guitar",
    modules: [
      { id: "g1", title: "Guitar Anatomy & Tuning", duration: "12 min", videoUrl: "https://www.youtube.com/embed/akolqB8DPC8", completed: false },
      { id: "g2", title: "Basic Chords & Strumming", duration: "20 min", videoUrl: "https://www.youtube.com/embed/BBz-Ja23VEM", completed: false },
      { id: "g3", title: "Fingerpicking Patterns", duration: "18 min", videoUrl: "https://www.youtube.com/embed/Dg6UksYAVTw", completed: false },
      { id: "g4", title: "Your First Song", duration: "15 min", videoUrl: "https://www.youtube.com/embed/g5NlBpDCq0s", completed: false },
    ],
  },
  {
    skill: "Data Science",
    modules: [
      { id: "d1", title: "Data Science Overview", duration: "15 min", videoUrl: "https://www.youtube.com/embed/ua-CiDNNj30", completed: false },
      { id: "d2", title: "Pandas & Data Wrangling", duration: "25 min", videoUrl: "https://www.youtube.com/embed/vmEHCJofslg", completed: false },
      { id: "d3", title: "Data Visualization", duration: "20 min", videoUrl: "https://www.youtube.com/embed/MPu5bAYFfYc", completed: false },
      { id: "d4", title: "ML Fundamentals", duration: "30 min", videoUrl: "https://www.youtube.com/embed/JcI5E2Ng4r4", completed: false },
    ],
  },
  {
    skill: "Photography",
    modules: [
      { id: "ph1", title: "Camera Basics", duration: "15 min", videoUrl: "https://www.youtube.com/embed/V7z7BAZdt2M", completed: false },
      { id: "ph2", title: "Composition Techniques", duration: "18 min", videoUrl: "https://www.youtube.com/embed/7Z7nFbsHO8I", completed: false },
      { id: "ph3", title: "Lighting Mastery", duration: "20 min", videoUrl: "https://www.youtube.com/embed/xiDf8Hm3mh0", completed: false },
      { id: "ph4", title: "Editing & Post-Processing", duration: "22 min", videoUrl: "https://www.youtube.com/embed/-d2Ro8v1qLk", completed: false },
    ],
  },
  {
    skill: "Public Speaking",
    modules: [
      { id: "ps1", title: "Overcoming Stage Fear", duration: "15 min", videoUrl: "https://www.youtube.com/embed/2mRGGN4E2HY", completed: false },
      { id: "ps2", title: "Crafting Your Story", duration: "18 min", videoUrl: "https://www.youtube.com/embed/Kb4N7h_hDAM", completed: false },
      { id: "ps3", title: "Body Language & Voice", duration: "20 min", videoUrl: "https://www.youtube.com/embed/5iG89TjOSZM", completed: false },
      { id: "ps4", title: "Handling Q&A Sessions", duration: "15 min", videoUrl: "https://www.youtube.com/embed/3g1t3_RfrWqU", completed: false },
    ],
  },
]

const staticResources = [
  { title: "Course Cheat Sheet", type: "PDF", url: "#" },
  { title: "Practice Exercises", type: "Link", url: "#" },
  { title: "Reference Documentation", type: "Link", url: "#" },
  { title: "Community Forum", type: "Link", url: "#" },
]

export default function SessionPage() {
  const { user: authUser, status } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [otherUser, setOtherUser] = useState<User | null>(null)
  const [activeConv, setActiveConv] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState("")
  const [activeTab, setActiveTab] = useState<"modules" | "video" | "resources">("modules")
  const [activeModule, setActiveModule] = useState<CourseModule | null>(null)
  const [courseModules, setCourseModules] = useState<CourseModule[]>([])
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set())
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated" && authUser?.id) {
      setCurrentUser(store.getUser(authUser.id) || null)
      const convId = params.id as string
      const conv = store.getConversations().find((c) => c.id === convId)
      if (conv) {
        setActiveConv(conv)
        const otherId = conv.participants.find((p) => p !== authUser.id)
        if (otherId) {
          const ou = store.getUser(otherId)
          setOtherUser(ou || null)
          if (ou) {
            const skillName = ou.skills.find((s) => s.authStatus === "verified")?.name || ou.skills[0]?.name || "React"
            const course = staticCourses.find((c) => c.skill === skillName) || staticCourses[0]
            const stored = store.getMessages(convId)
            setMessages(stored)
            const savedCompleted = localStorage.getItem(`session_${convId}_completed`)
            if (savedCompleted) {
              setCompletedModules(new Set(JSON.parse(savedCompleted)))
            }
            const modulesWithState = course.modules.map((m) => ({
              ...m,
              completed: savedCompleted ? JSON.parse(savedCompleted).includes(m.id) : false,
            }))
            setCourseModules(modulesWithState)
            setActiveModule(modulesWithState[0])
          }
        }
      }
    }
  }, [status, router, authUser, params.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = () => {
    if (!text.trim() || !activeConv || !authUser?.id) return
    const msg: Message = {
      id: generateId(),
      conversationId: activeConv.id,
      senderId: authUser.id,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    }
    store.addMessage(activeConv.id, msg)
    setMessages([...messages, msg])
    const convs = store.getConversations()
    const idx = convs.findIndex((c) => c.id === activeConv.id)
    if (idx !== -1) {
      convs[idx].lastMessage = text.trim()
      convs[idx].lastMessageAt = msg.createdAt
      store.setConversations(convs)
    }
    if (otherUser) {
      store.addNotification(otherUser.id, {
        id: generateId(),
        userId: otherUser.id,
        type: "message",
        message: `${currentUser?.name || "Someone"}: ${text.trim().slice(0, 50)}${text.length > 50 ? "..." : ""}`,
        read: false,
        link: `/session/${activeConv.id}`,
        createdAt: msg.createdAt,
      })
    }
    setText("")
  }

  const toggleComplete = (moduleId: string) => {
    const next = new Set(completedModules)
    if (next.has(moduleId)) {
      next.delete(moduleId)
    } else {
      next.add(moduleId)
    }
    setCompletedModules(next)
    if (activeConv) {
      localStorage.setItem(`session_${activeConv.id}_completed`, JSON.stringify([...next]))
    }
    setCourseModules(courseModules.map((m) => m.id === moduleId ? { ...m, completed: !m.completed } : m))
  }

  const completedCount = courseModules.filter((m) => m.completed).length

  if (!activeConv || !otherUser) {
    return (
      <div className="min-h-screen gradient-subtle">
        <Navbar />
        <main className="mx-auto max-w-4xl px-4 py-16 text-center">
          <div className="animate-pulse">
            <div className="h-12 w-12 mx-auto rounded-full gradient-bg mb-4" />
            <p className="text-[hsl(var(--muted-foreground))]">Loading session...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen gradient-subtle">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-6 section-in">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg text-white floating">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Learning Session</h1>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Mentored by {otherUser.name}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/video-call/${activeConv.id}`}>
              <Button variant="primary" className="hover-lift btn-shine pulse-ring">
                <Video className="h-4 w-4 mr-2" />
                Video Call
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="card-shadow border-0 tilt-card">
              <CardContent className="p-0">
                <div className="flex border-b border-[hsl(var(--border))]">
                  <button
                    onClick={() => setActiveTab("modules")}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 ${
                      activeTab === "modules"
                        ? "border-b-2 border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                        : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
                    }`}
                  >
                    <BookOpen className="h-4 w-4 inline mr-1.5" />
                    Course Modules
                  </button>
                  <button
                    onClick={() => setActiveTab("video")}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 ${
                      activeTab === "video"
                        ? "border-b-2 border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                        : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
                    }`}
                  >
                    <CirclePlay className="h-4 w-4 inline mr-1.5" />
                    Video Player
                  </button>
                  <button
                    onClick={() => setActiveTab("resources")}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 ${
                      activeTab === "resources"
                        ? "border-b-2 border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                        : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
                    }`}
                  >
                    <FileText className="h-4 w-4 inline mr-1.5" />
                    Resources
                  </button>
                </div>

                <div className="p-5">
                  {activeTab === "modules" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">{otherUser.skills.find((s) => s.authStatus === "verified")?.name || "Course"} Modules</h3>
                        <Badge variant="primary">{completedCount}/{courseModules.length} Complete</Badge>
                      </div>
                      {courseModules.map((mod, i) => (
                        <div
          key={mod.id}
          className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer hover-lift tilt-card ${
            activeModule?.id === mod.id
              ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
              : "border-[hsl(var(--border))] bg-[hsl(var(--card))]"
          }`}
                          onClick={() => { setActiveModule(mod); setActiveTab("video") }}
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--primary))]/10 text-xs font-bold text-[hsl(var(--primary))]">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{mod.title}</p>
                            <p className="text-xs text-[hsl(var(--muted-foreground))]">{mod.duration}</p>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleComplete(mod.id) }}
                            className="cursor-pointer"
                          >
                            <CheckCircle2
                              className={`h-5 w-5 transition-colors ${
                                mod.completed
                                  ? "text-[hsl(var(--secondary))]"
                                  : "text-[hsl(var(--muted-foreground))]"
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                      {completedCount === courseModules.length && courseModules.length > 0 && (
                        <div className="mt-4 p-4 rounded-xl bg-[hsl(var(--secondary))]/10 border border-[hsl(var(--secondary))]/20 text-center pulse-glow">
                          <GraduationCap className="h-8 w-8 mx-auto text-[hsl(var(--secondary))] mb-2" />
                          <p className="font-semibold text-[hsl(var(--secondary))]">Course Complete!</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">All modules finished. Great work!</p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "video" && (
                    <div>
                      {activeModule ? (
                        <div>
                          <h3 className="font-semibold mb-3">{activeModule.title}</h3>
                          <div className="aspect-video rounded-xl overflow-hidden bg-black mb-3">
                            <iframe
                              src={activeModule.videoUrl}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                          <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                            <PlayCircle className="h-4 w-4" />
                            <span>{activeModule.duration}</span>
                            <span className="mx-2">•</span>
                            <button
                              onClick={() => toggleComplete(activeModule.id)}
                              className={`font-medium cursor-pointer ${
                                completedModules.has(activeModule.id)
                                  ? "text-[hsl(var(--secondary))]"
                                  : "text-[hsl(var(--primary))]"
                              }`}
                            >
                              {completedModules.has(activeModule.id) ? "✓ Completed" : "Mark as Complete"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <CirclePlay className="h-12 w-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
                          <p className="text-[hsl(var(--muted-foreground))]">Select a module to start watching</p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "resources" && (
                    <div className="space-y-3">
                      <h3 className="font-semibold mb-3">Learning Resources</h3>
                      {staticResources.map((r, i) => (
                        <a
                          key={i}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] hover:border-[hsl(var(--primary))]/30 transition-all"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--primary))]/10">
                            {r.type === "PDF" ? (
                              <FileText className="h-4 w-4 text-[hsl(var(--primary))]" />
                            ) : (
                              <Link2 className="h-4 w-4 text-[hsl(var(--primary))]" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{r.title}</p>
                            <p className="text-xs text-[hsl(var(--muted-foreground))]}">{r.type}</p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                        </a>
                      ))}
                      <div className="mt-4 p-4 rounded-xl bg-[hsl(var(--muted))]">
                        <p className="text-sm font-medium mb-2">Link from Mentor</p>
                        <a
                          href={otherUser.skills[0]?.githubLinks[0] || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-[hsl(var(--primary))] hover:underline"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          {otherUser.name}&apos;s Portfolio
                        </a>
                        {otherUser.skills[0]?.demoVideoUrl && (
                          <a
                            href={otherUser.skills[0].demoVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-[hsl(var(--primary))] hover:underline mt-1"
                          >
                            <CirclePlay className="h-3.5 w-3.5" />
                            Demo Video
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="card-shadow border-0 overflow-hidden flex flex-col tilt-card" style={{ maxHeight: "600px" }}>
              <CardHeader className="pb-3 border-b border-[hsl(var(--border))]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[hsl(var(--secondary))]" />
                    <CardTitle className="text-sm">Chat with {otherUser.name.split(" ")[0]}</CardTitle>
                  </div>
                  <Link href={`/profile/${otherUser.id}`}>
                    <Avatar size="sm" fallback={otherUser.name.charAt(0)} />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-3 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center py-8">
                    <MessageSquare className="h-8 w-8 mx-auto text-[hsl(var(--muted-foreground))] mb-2" />
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Start a conversation</p>
                  </div>
                )}
                {messages.map((msg) => {
                  const isMe = msg.senderId === authUser?.id
                  return (
                    <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                          isMe
                            ? "gradient-bg text-white rounded-tr-sm"
                            : "bg-[hsl(var(--muted))] rounded-tl-sm"
                        }`}
                      >
                        <p>{msg.text}</p>
                        <p className={`text-[10px] mt-0.5 ${isMe ? "text-white/70" : "text-[hsl(var(--muted-foreground))]"}`}>
                          {timeAgo(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </CardContent>
              <div className="p-3 border-t border-[hsl(var(--border))]">
                <div className="flex gap-2">
                  <input
                    className="flex-1 h-9 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                    placeholder="Type a message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  />
                  <Button variant="primary" size="sm" onClick={handleSend} disabled={!text.trim()} className="click-bounce">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="card-shadow border-0 tilt-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Star className="h-4 w-4 text-[hsl(var(--accent))]" />
                  Mentor Info
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <Avatar size="md" fallback={otherUser.name.charAt(0)} />
                  <div>
                    <p className="font-medium text-sm">{otherUser.name}</p>
                    <Badge variant="primary" className="capitalize text-[10px]">{otherUser.role}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm mb-3">
                  <Star className="h-3.5 w-3.5 text-[hsl(var(--accent))] fill-[hsl(var(--accent))]" />
                  <span className="font-medium">{otherUser.rating.toFixed(1)}</span>
                  <span className="text-xs text-[hsl(var(--muted-foreground))]}">({otherUser.reviewCount} reviews)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {otherUser.skills.map((s) => (
                    <Badge key={s.name}>{s.name}</Badge>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-[hsl(var(--border))]">
                  <Link href={`/video-call/${activeConv.id}`}>
                    <Button variant="outline" className="w-full hover-lift">
                      <Phone className="h-4 w-4 mr-2" />
                      Start Video Call
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
