"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { store } from "@/lib/store"
import { generateId } from "@/lib/utils"
import { calculateSessionPoints } from "@/lib/points"
import type { User } from "@/types"
import { PhoneOff, Mic, MicOff, Video, VideoOff, Phone } from "lucide-react"
import Link from "next/link"
import Peer from "peerjs"

export default function VideoCallPage() {
  const { user: authUser, status } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [otherUser, setOtherUser] = useState<User | null>(null)
  const [callStatus, setCallStatus] = useState<"idle" | "calling" | "connected" | "ended">("idle")
  const [muted, setMuted] = useState(false)
  const [videoOff, setVideoOff] = useState(false)
  const [sessionCompleted, setSessionCompleted] = useState(false)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const peerRef = useRef<Peer | null>(null)
  const callRef = useRef<any>(null)
  const localStreamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated" && authUser?.id) {
      setCurrentUser(store.getUser(authUser.id) ?? null)
      const conv = store.getConversations().find((c) => c.id === params.roomId)
      if (conv) {
        const otherId = conv.participants.find((p) => p !== authUser.id)
        if (otherId) setOtherUser(store.getUser(otherId) || null)
      }
    }
  }, [status, router, authUser, params.roomId])

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      localStreamRef.current = stream
      if (localVideoRef.current) localVideoRef.current.srcObject = stream
      setCallStatus("calling")

      const peer = new Peer(generateId())
      peerRef.current = peer

      peer.on("call", (call) => {
        call.answer(stream)
        call.on("stream", (remoteStream) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream
            setCallStatus("connected")
          }
        })
        callRef.current = call
      })

      peer.on("open", () => {
        const conv = store.getConversations().find((c) => c.id === params.roomId)
        if (conv && authUser?.id) {
          const otherId = conv.participants.find((p) => p !== authUser.id)
          if (otherId) {
            const conn = peer.connect(otherId)
            conn.on("open", () => {
              setCallStatus("connected")
            })
          }
        }
      })
    } catch (err) {
      console.error("Failed to start call:", err)
      setCallStatus("idle")
    }
  }

  const endCall = () => {
    if (callRef.current) callRef.current.close()
    if (peerRef.current) peerRef.current.destroy()
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop())
    }
    setCallStatus("ended")
    setSessionCompleted(true)

    if (authUser?.id && otherUser?.id && currentUser) {
      const points = calculateSessionPoints()
      store.updateUser(authUser.id, {
        creditPoints: (currentUser?.creditPoints || 0) + points,
      })
      if (otherUser) {
        store.updateUser(otherUser.id, {
          creditPoints: (otherUser.creditPoints || 0) + points,
        })
      }

      store.addSession({
        id: generateId(),
        tutorId: otherUser?.id || "",
        learnerId: authUser.id,
        status: "completed",
        completedAt: new Date().toISOString(),
        pointsAwarded: points,
      })
    }
  }

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = muted))
      setMuted(!muted)
    }
  }

  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((t) => (t.enabled = videoOff))
      setVideoOff(!videoOff)
    }
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 glass border-b border-[hsl(var(--border))]">
        <Link href={`/chat/${params.roomId}`}>
          <Button variant="ghost" size="sm" className="text-[hsl(var(--foreground))]">
            ← Back to Chat
          </Button>
        </Link>
        <div className="flex items-center gap-2 text-[hsl(var(--foreground))]">
          <Avatar size="sm" fallback={otherUser?.name?.charAt(0) || "?"} />
          <span className="text-sm font-medium">{otherUser?.name || "Connecting..."}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            callStatus === "connected" ? "bg-[hsl(var(--secondary))]/20 text-[hsl(var(--secondary))]" :
            callStatus === "calling" ? "bg-[hsl(39,70%,75%)]/20 text-[hsl(39,70%,60%)]" :
            "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
          }`}>
            {callStatus === "connected" ? "Connected" : callStatus === "calling" ? "Connecting..." : "Disconnected"}
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 relative">
        {callStatus === "idle" && !sessionCompleted && (
          <Card className="p-8 text-center">
            <div className="flex justify-center mb-4">
              <Avatar size="xl" fallback={otherUser?.name?.charAt(0) || "?"} />
            </div>
            <h3 className="text-[hsl(var(--foreground))] font-semibold mb-2">Ready to connect with {otherUser?.name}?</h3>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">Start a video call to begin your mentorship session</p>
            <Button variant="primary" onClick={startCall} className="mx-auto">
              <Phone className="h-4 w-4 mr-2" />
              Start Call
            </Button>
          </Card>
        )}

        {callStatus === "connected" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full max-w-5xl">
            <div className="relative rounded-xl overflow-hidden bg-[hsl(var(--card))] aspect-video">
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute bottom-3 left-3">
                <p className="text-white text-sm font-medium bg-black/50 px-2 py-1 rounded">
                  {otherUser?.name || "Remote"}
                </p>
              </div>
            </div>
            <div className="relative rounded-xl overflow-hidden bg-[hsl(var(--card))] aspect-video">
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute bottom-3 left-3">
                <p className="text-white text-sm font-medium bg-black/50 px-2 py-1 rounded">
                  {currentUser?.name || "You"}
                </p>
              </div>
            </div>
          </div>
        )}

        {callStatus === "calling" && (
          <div className="text-center">
            <div className="animate-pulse mb-4">
              <Avatar size="xl" fallback={otherUser?.name?.charAt(0) || "?"} />
            </div>
            <p className="text-[hsl(var(--foreground))] font-medium">Connecting...</p>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Please wait while we establish the connection</p>
          </div>
        )}

        {sessionCompleted && (
          <Card className="p-8 text-center max-w-sm">
            <div className="flex justify-center mb-4">
              <Avatar size="xl" fallback={otherUser?.name?.charAt(0) || "?"} />
            </div>
            <h3 className="text-[hsl(var(--foreground))] font-semibold mb-2">Session Completed!</h3>
            <p className="text-sm text-[hsl(var(--secondary))] mb-1">+{calculateSessionPoints()} points earned</p>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">Great learning session with {otherUser?.name}</p>
            <div className="flex gap-3 justify-center">
              <Link href={`/chat/${params.roomId}`}>
                <Button variant="outline">Return to Chat</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="primary">Dashboard</Button>
              </Link>
            </div>
          </Card>
        )}
      </div>

      {(callStatus === "connected" || callStatus === "calling") && (
        <div className="flex items-center justify-center gap-4 py-4 glass border-t border-[hsl(var(--border))]">
          <Button
            variant={muted ? "destructive" : "ghost"}
            size="lg"
            onClick={toggleMute}
            className="rounded-full h-12 w-12 p-0"
          >
            {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>
          <Button
            variant={videoOff ? "destructive" : "ghost"}
            size="lg"
            onClick={toggleVideo}
            className="rounded-full h-12 w-12 p-0"
          >
            {videoOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
          </Button>
          <Button
            variant="destructive"
            size="lg"
            onClick={endCall}
            className="rounded-full h-12 w-12 p-0"
          >
            <PhoneOff className="h-5 w-5" />
          </Button>
        </div>
      )}
    </div>
  )
}
