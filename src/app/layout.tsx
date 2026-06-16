import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/lib/auth-context"
import { CursorFollower } from "@/components/ui/cursor-follower"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "SkillSwap - Learn, Grow Together",
  description: "A platform where students exchange skills and learn from each other through mentorship.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased min-h-screen`}>
        <div className="mesh-bg" />
        <div className="floating-orb a" />
        <div className="floating-orb b" />
        <div className="floating-orb c" />
        <AuthProvider>
          <CursorFollower />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
