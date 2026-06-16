"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { store } from "@/lib/store"
import { generateId, timeAgo } from "@/lib/utils"
import type { User, Conversation, Message } from "@/types"
import { isSkillVerified } from "@/types"
import { Send, Video, MessageSquare, ArrowLeft, Sparkles } from "lucide-react"
import Link from "next/link"

export default function ChatPage() {
  const { user: authUser, status } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConv, setActiveConv] = useState<Conversation | null>(null)
  const [otherUser, setOtherUser] = useState<User | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState("")
  const [suggestions, setSuggestions] = useState<User[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated" && authUser?.id) {
      setCurrentUser(store.getUser(authUser.id) || null)
      const convs = store.getConversations().filter((c) =>
        c.participants.includes(authUser.id)
      ).sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
      setConversations(convs)

      const top = store.getUsers()
        .filter((u) => u.role !== "learner" && u.id !== authUser.id && u.skills.some(isSkillVerified))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 5)
      setSuggestions(top)
    }
  }, [status, router, authUser])

  useEffect(() => {
    const convId = params.conversationId as string
    if (convId && authUser?.id) {
      const conv = store.getConversations().find((c) => c.id === convId)
      if (conv) {
        setActiveConv(conv)
        const otherId = conv.participants.find((p) => p !== authUser.id)
        if (otherId) setOtherUser(store.getUser(otherId) || null)
        setMessages(store.getMessages(convId))
      }
    }
  }, [params.conversationId, authUser])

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
      setConversations([...convs].sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()))
    }

    if (otherUser) {
      store.addNotification(otherUser.id, {
        id: generateId(),
        userId: otherUser.id,
        type: "message",
        message: `${currentUser?.name || "Someone"}: ${text.trim().slice(0, 50)}${text.length > 50 ? "..." : ""}`,
        read: false,
        link: `/chat/${activeConv.id}`,
        createdAt: msg.createdAt,
      })
    }

    setText("")
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
          <Card className="lg:col-span-1 overflow-hidden flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <MessageSquare className="h-4 w-4" />
                Conversations
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-0">
              {conversations.length === 0 && (
                <div className="p-4 text-center">
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">No conversations yet</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                    Connect with someone to start chatting
                  </p>
                </div>
              )}
              {conversations.map((conv) => {
                const otherId = conv.participants.find((p) => p !== authUser?.id)
                const ou = otherId ? store.getUser(otherId) : null
                const isActive = activeConv?.id === conv.id
                return (
                  <Link
                    key={conv.id}
                    href={`/chat/${conv.id}`}
                    className={`flex items-center gap-3 p-3 hover:bg-[hsl(var(--secondary))] transition-colors ${
                      isActive ? "bg-[hsl(var(--secondary))]" : ""
                    }`}
                  >
                    <Avatar size="sm" fallback={ou?.name?.charAt(0) || "?"} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{ou?.name || "Unknown"}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{conv.lastMessage}</p>
                    </div>
                  </Link>
                )
              })}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 overflow-hidden flex flex-col">
            {activeConv && otherUser ? (
              <>
                <CardHeader className="pb-3 border-b border-[hsl(var(--border))]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Link href={`/profile/${otherUser.id}`}>
                        <Avatar size="md" fallback={otherUser.name.charAt(0)} />
                      </Link>
                      <div>
                        <Link href={`/profile/${otherUser.id}`}>
                          <CardTitle className="text-sm hover:underline">{otherUser.name}</CardTitle>
                        </Link>
                        <Badge variant="primary" className="capitalize text-[10px]">{otherUser.role}</Badge>
                      </div>
                    </div>
                    <Link href={`/video-call/${activeConv.id}`}>
                      <Button variant="primary" size="sm">
                        <Video className="h-4 w-4 mr-1" />
                        Call
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg) => {
                    const isMe = msg.senderId === authUser?.id
                    return (
                      <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[75%] px-3 py-2 rounded-xl text-sm ${
                            isMe
                              ? "gradient-bg text-white rounded-tr-sm"
                              : "bg-[hsl(var(--secondary))] rounded-tl-sm"
                          }`}
                        >
                          <p>{msg.text}</p>
                          <p className={`text-[10px] mt-1 ${isMe ? "text-white/70" : "text-[hsl(var(--muted-foreground))]"}`}>
                            {timeAgo(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </CardContent>
                <div className="p-4 border-t border-[hsl(var(--border))]">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type a message..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    />
                    <Button variant="primary" onClick={handleSend} disabled={!text.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <MessageSquare className="h-12 w-12 text-[hsl(var(--muted-foreground))] mb-4" />
                <h3 className="font-semibold mb-1">Select a conversation</h3>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">
                  Choose a chat from the sidebar or connect with a mentor
                </p>

                <Separator className="mb-6" />

                <div className="w-full max-w-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-[hsl(var(--accent))]" />
                    <span className="text-sm font-medium">AI Suggestions — Top Mentors</span>
                  </div>
                  <div className="space-y-2">
                    {suggestions.map((s) => (
                      <Link
                        key={s.id}
                        href={`/profile/${s.id}`}
                        className="flex items-center gap-3 p-2 rounded-md hover:bg-[hsl(var(--secondary))] transition-colors"
                      >
                        <Avatar size="sm" fallback={s.name.charAt(0)} />
                        <div className="flex-1 text-left">
                          <p className="text-sm font-medium">{s.name}</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">
                            {s.skills.slice(0, 2).map((sk) => sk.name).join(", ")}
                          </p>
                        </div>
                        <Badge variant="primary">{s.rating.toFixed(1)}</Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  )
}
