"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { store } from "./store"
import { setCookie, getCookie, removeCookie } from "./cookie"
import type { User } from "@/types"
import bcrypt from "bcryptjs"

interface AuthUser {
  id: string
  email: string
  name: string
}

interface AuthContextType {
  user: AuthUser | null
  profile: User | null
  status: "loading" | "authenticated" | "unauthenticated"
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  refreshProfile: () => void
  loginAs: (userId: string, redirectTo?: string) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<User | null>(null)
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated">("loading")

  const refreshProfile = useCallback(() => {
    if (user) {
      const p = store.getUser(user.id)
      setProfile(p || null)
    }
  }, [user])

  useEffect(() => {
    store.ensureSeeded()
    const savedId = getCookie("skillswap_session")
    if (savedId) {
      const stored = store.getUser(savedId)
      if (stored) {
        setUser({ id: stored.id, email: stored.email, name: stored.name })
        setProfile(stored)
        setStatus("authenticated")
        return
      }
    }
    setStatus("unauthenticated")
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    const stored = store.getUserByEmail(email)
    if (!stored) return false

    const valid = await bcrypt.compare(password, stored.password)
    if (!valid) return false

    setCookie("skillswap_session", stored.id)
    setUser({ id: stored.id, email: stored.email, name: stored.name })
    setProfile(stored)
    setStatus("authenticated")
    return true
  }

  const logout = () => {
    removeCookie("skillswap_session")
    setUser(null)
    setProfile(null)
    setStatus("unauthenticated")
  }

  const loginAs = (userId: string, redirectTo?: string) => {
    const stored = store.getUser(userId)
    if (!stored) return
    setCookie("skillswap_session", stored.id)
    setUser({ id: stored.id, email: stored.email, name: stored.name })
    setProfile(stored)
    setStatus("authenticated")
    setTimeout(() => {
      window.location.href = redirectTo || "/dashboard"
    }, 100)
  }

  return (
    <AuthContext.Provider value={{ user, profile, status, login, logout, refreshProfile, loginAs }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
