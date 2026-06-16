"use client"

import { Suspense, useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { store } from "@/lib/store"
import type { Role } from "@/types"
import { GraduationCap, UserCheck, RefreshCw } from "lucide-react"

const roles: { value: Role; label: string; description: string; icon: typeof GraduationCap }[] = [
  {
    value: "learner",
    label: "Learner",
    description: "I want to learn new skills from others",
    icon: GraduationCap,
  },
  {
    value: "tutor",
    label: "Tutor",
    description: "I want to teach and mentor others",
    icon: UserCheck,
  },
  {
    value: "swapper",
    label: "Skill Swapper",
    description: "I want to both teach and learn from others",
    icon: RefreshCw,
  },
]

function RoleSelectContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userId = searchParams.get("id")
  const [selected, setSelected] = useState<Role | null>(null)

  useEffect(() => {
    if (!userId) router.push("/auth/register")
  }, [userId, router])

  const handleContinue = () => {
    if (!selected || !userId) return
    store.updateUser(userId, { role: selected })
    router.push(`/profile/setup?id=${userId}&role=${selected}`)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-xl">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold">Choose your role</CardTitle>
          <CardDescription className="text-base">
            How would you like to participate in SkillSwap?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {roles.map((role) => {
            const Icon = role.icon
            return (
              <button
                key={role.value}
                onClick={() => setSelected(role.value)}
                className={`w-full flex items-start gap-4 p-5 rounded-[calc(var(--radius))] border-2 text-left transition-all cursor-pointer ${
                  selected === role.value
                    ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10"
                    : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/50 hover:bg-[hsl(var(--primary))]/5"
                }`}
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                  selected === role.value ? "gradient-bg" : "bg-[hsl(var(--secondary))]"
                }`}>
                  <Icon className={`h-6 w-6 ${selected === role.value ? "text-white" : "text-[hsl(var(--muted-foreground))]"}`} />
                </div>
                <div>
                  <p className="font-semibold text-base">{role.label}</p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">{role.description}</p>
                </div>
              </button>
            )
          })}

          <div className="pt-2">
            <p className="text-xs text-[hsl(var(--muted-foreground))] mb-3">
              {selected === "tutor" || selected === "swapper"
                ? "Tutors and Swappers need to verify their skills with certifications and demos. Learners can start immediately."
                : "As a learner, you can start browsing and requesting mentors right away."}
            </p>
            <Button
              variant="primary"
              className="w-full"
              disabled={!selected}
              onClick={handleContinue}
            >
              Continue
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function RoleSelectPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-center">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Loading...</p>
        </div>
      </div>
    }>
      <RoleSelectContent />
    </Suspense>
  )
}
