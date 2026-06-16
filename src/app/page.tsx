"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, BookOpen, MessageCircle, Video, Trophy, Sparkles, Users, Star } from "lucide-react"

const features = [
  {
    icon: Users,
    title: "Skill Exchange",
    description: "Connect with peers who have the skills you want and exchange knowledge.",
  },
  {
    icon: MessageCircle,
    title: "Smart Matching",
    description: "AI-powered suggestions connect you with the perfect mentor or learning partner.",
  },
  {
    icon: Video,
    title: "Live Mentorship",
    description: "1-on-1 video sessions with screen sharing for hands-on learning.",
  },
  {
    icon: Trophy,
    title: "Leaderboard & Points",
    description: "Earn credit points and climb the ranks as you teach and learn.",
  },
  {
    icon: Star,
    title: "Verified Tutors",
    description: "All tutors are AI-verified with certifications and demo portfolios.",
  },
  {
    icon: BookOpen,
    title: "Resource Library",
    description: "Share and access learning resources within your mentor network.",
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full border-b border-[hsl(var(--border))]/50 bg-[hsl(var(--background))]/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg text-white text-sm font-bold">S</div>
            <span className="text-lg font-bold gradient-text">SkillSwap</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="primary">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bento-bg" />
        <div className="absolute top-40 left-1/4 w-72 h-72 bg-[hsl(174,50%,72%)/20] rounded-full blur-3xl floating" />
        <div className="absolute bottom-40 right-1/4 w-96 h-96 bg-[hsl(260,42%,60%)/15] rounded-full blur-3xl floating" style={{ animationDelay: "1.5s" }} />
        <div className="relative mx-auto max-w-4xl text-center section-in">
          <div className="inline-flex items-center gap-1 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1 text-sm text-[hsl(var(--muted-foreground))] mb-6">
            <Sparkles className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
            Welcome to the future of skill sharing
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight">
            <span className="gradient-text">Learn, Grow Together</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-[hsl(var(--muted-foreground))] max-w-2xl mx-auto leading-relaxed">
            "Every master was once a beginner. Every teacher was once a student. 
            SkillSwap connects you with the right person to exchange skills, 
            share knowledge, and grow together."
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button variant="primary" size="lg" className="text-base btn-shine pulse-ring">
                Start Your Journey
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg" className="text-base click-bounce">
                I already have an account
              </Button>
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            <div className="text-center stagger-1">
              <p className="text-3xl font-bold gradient-text count-up">100+</p>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Active Learners</p>
            </div>
            <div className="text-center stagger-2">
              <p className="text-3xl font-bold gradient-text count-up">50+</p>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Verified Tutors</p>
            </div>
            <div className="text-center stagger-3">
              <p className="text-3xl font-bold gradient-text count-up">30+</p>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Skills Available</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 border-t border-[hsl(var(--border))]/50">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12 section-in">
            <h2 className="text-3xl font-bold">How SkillSwap Works</h2>
            <p className="text-[hsl(var(--muted-foreground))] mt-2">Everything you need to exchange skills effectively</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => {
              const Icon = feature.icon
              const staggerClass = `stagger-${Math.min(i + 1, 8)}`
              return (
                <Card key={feature.title} className={`border-0 shadow-sm hover:shadow-md transition-all hover-lift tilt-card ${staggerClass}`}>
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg gradient-bg mb-4">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">{feature.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 border-t border-[hsl(var(--border))]/50">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold gradient-text">Ready to grow together?</h2>
          <p className="mt-4 text-lg text-[hsl(var(--muted-foreground))]">
            Join SkillSwap today and start exchanging skills with passionate learners and mentors.
          </p>
          <Link href="/auth/register">
            <Button variant="primary" size="lg" className="mt-8 text-base">
              Join Now — It&apos;s Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[hsl(var(--border))]/50 py-8 px-4">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded gradient-bg text-white text-[10px] font-bold">S</div>
            <span className="text-sm font-semibold">SkillSwap</span>
          </div>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            © 2026 SkillSwap. Learn, grow together.
          </p>
        </div>
      </footer>
    </div>
  )
}
