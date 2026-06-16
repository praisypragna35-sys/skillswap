"use client"

import { useAuth } from "@/lib/auth-context"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { store } from "@/lib/store"
import type { User as UserType } from "@/types"
import { Bell, MessageSquare, Search, LogOut, User, LayoutDashboard, Trophy, RefreshCw, Users, X } from "lucide-react"
import { useState, useEffect, useRef } from "react"

const seedAccounts = [
  { id: "seed-user-1", name: "Alice Chen", email: "alice@skillswap.dev" },
  { id: "seed-user-2", name: "Bob Martinez", email: "bob@skillswap.dev" },
  { id: "seed-user-3", name: "Carol Smith", email: "carol@skillswap.dev" },
  { id: "seed-user-4", name: "Diana Patel", email: "diana@skillswap.dev" },
]

export function Navbar() {
  const { user, logout, loginAs } = useAuth()
  const pathname = usePathname()
  const [unreadNotifs, setUnreadNotifs] = useState(0)
  const [showDropdown, setShowDropdown] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [showSwitcher, setShowSwitcher] = useState(false)
  const [profile, setProfile] = useState<UserType | null>(null)
  const [notifications, setNotifications] = useState<{ id: string; message: string; time: string; read: boolean; link: string }[]>([])
  const notifRef = useRef<HTMLDivElement>(null)
  const switcherRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (user?.id) {
      const u = store.getUser(user.id)
      setProfile(u || null)
      if (u) {
        const notifs = store.getNotifications(u.id)
        setUnreadNotifs(notifs.filter((n) => !n.read).length)
        setNotifications(notifs.slice(0, 8).map((n) => ({
          id: n.id,
          message: n.message,
          time: new Date(n.createdAt).toLocaleDateString(),
          read: n.read,
          link: n.link,
        })))
      }
    }
  }, [user])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false)
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) setShowSwitcher(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  if (!user) return null

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[hsl(var(--border))] bg-[#0a0812]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg text-white text-sm font-bold">
              S
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:inline">
              SkillSwap
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-1">
            <Link
              href="/dashboard"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === "/dashboard"
                  ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
                  : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
              }`}
            >
              <LayoutDashboard className="h-4 w-4 inline mr-1.5" />
              Dashboard
            </Link>
            <Link
              href="/leaderboard"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === "/leaderboard"
                  ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
                  : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
              }`}
            >
              <Trophy className="h-4 w-4 inline mr-1.5" />
              Leaderboard
            </Link>
            <Link
              href="/search"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === "/search"
                  ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
                  : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
              }`}
            >
              <Users className="h-4 w-4 inline mr-1.5" />
              Find People
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/search">
            <Button variant="ghost" size="sm" className="md:hidden">
              <Search className="h-4 w-4" />
            </Button>
          </Link>

          <div className="relative" ref={notifRef}>
            <Button variant="ghost" size="sm" className="relative" onClick={() => setShowNotifs(!showNotifs)}>
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] text-white font-bold">
                  {unreadNotifs > 9 ? "9+" : unreadNotifs}
                </span>
              )}
            </Button>
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18] shadow-lg z-50 py-2">
                <div className="px-4 py-2 border-b border-[hsl(var(--border))]">
                  <p className="text-sm font-semibold">Notifications</p>
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  {notifications.length === 0 && (
                    <p className="text-xs text-[hsl(var(--muted-foreground))] p-4 text-center">No notifications</p>
                  )}
                  {notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={n.link}
                      className={`flex items-start gap-3 px-4 py-3 hover:bg-[hsl(var(--muted))] transition-colors ${
                        !n.read ? "bg-[hsl(var(--primary))]/5" : ""
                      }`}
                      onClick={() => setShowNotifs(false)}
                    >
                      <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${!n.read ? "bg-[hsl(var(--primary))]" : "bg-transparent"}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!n.read ? "font-medium" : "text-[hsl(var(--muted-foreground))]"}`}>{n.message}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5">{n.time}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/dashboard"
                  className="block px-4 py-2 text-xs text-center text-[hsl(var(--primary))] hover:underline border-t border-[hsl(var(--border))]"
                  onClick={() => setShowNotifs(false)}
                >
                  View All
                </Link>
              </div>
            )}
          </div>

          <div className="relative" ref={switcherRef}>
            <Button variant="ghost" size="sm" onClick={() => setShowSwitcher(!showSwitcher)} className="hidden sm:flex items-center gap-1">
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="text-xs">Switch</span>
            </Button>
            {showSwitcher && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18] shadow-lg z-50 py-2">
                <div className="px-4 py-2 border-b border-[hsl(var(--border))]">
                  <p className="text-sm font-semibold">Switch Account</p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Login as a seed user (password: password123)</p>
                </div>
                {seedAccounts.map((sa) => {
                  const isActive = user?.id === sa.id
                  return (
                    <button
                      key={sa.id}
                      onClick={() => loginAs(sa.id)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-[hsl(var(--muted))] transition-colors cursor-pointer ${
                        isActive ? "bg-[hsl(var(--primary))]/5" : ""
                      }`}
                    >
                      <Avatar size="sm" fallback={sa.name.charAt(0)} />
                      <div className="text-left flex-1">
                        <p className="text-sm font-medium">{sa.name}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">{sa.email}</p>
                      </div>
                      {isActive && <Badge variant="primary" className="text-[9px]">Active</Badge>}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Avatar
                size="sm"
                fallback={profile?.name?.charAt(0) || "U"}
                src={profile?.avatar}
              />
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[hsl(var(--border))] bg-[#0d0b18] shadow-lg py-1 z-50">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-sm font-medium truncate">{profile?.name}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{profile?.email}</p>
                  <Badge variant="primary" className="mt-1 capitalize text-[10px]">{profile?.role}</Badge>
                </div>
                <Link
                  href={`/profile/${profile?.id}`}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-[hsl(var(--muted))]"
                  onClick={() => setShowDropdown(false)}
                >
                  <User className="h-4 w-4" />
                  My Profile
                </Link>
                <Link
                  href="/profile/edit"
                  className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-[hsl(var(--muted))]"
                  onClick={() => setShowDropdown(false)}
                >
                  <User className="h-4 w-4" />
                  Edit Profile
                </Link>
                <div className="border-t border-[hsl(var(--border))] mt-1 pt-1">
                  <button
                    onClick={() => { setShowDropdown(false); logout(); }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-[hsl(var(--muted))] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
