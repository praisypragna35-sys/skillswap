import type { Skill } from "@/types"

export interface AuthCheckResult {
  passed: boolean
  score: number
  details: string[]
}

export function simulateAIAuth(skill: Skill): AuthCheckResult {
  const details: string[] = []
  let score = 0

  if (skill.certifications.length > 0) {
    score += 30
    details.push(`✅ ${skill.certifications.length} certification(s) provided for "${skill.name}"`)
  } else {
    details.push(`⚠️ No certifications provided for "${skill.name}"`)
  }

  if (skill.demoVideoUrl) {
    score += 25
    details.push(`✅ Demo video link provided for "${skill.name}"`)
  } else {
    details.push(`⚠️ No demo video link provided for "${skill.name}"`)
  }

  if (skill.githubLinks.length > 0) {
    score += 20
    details.push(`✅ ${skill.githubLinks.length} GitHub/profile link(s) provided for "${skill.name}"`)
  } else {
    details.push(`⚠️ No GitHub or profile links provided for "${skill.name}"`)
  }

  if (skill.pastWorkLinks.length > 0) {
    score += 15
    details.push(`✅ ${skill.pastWorkLinks.length} past work link(s) provided for "${skill.name}"`)
  } else {
    details.push(`⚠️ No past work links provided for "${skill.name}"`)
  }

  const passed = score >= 50
  return { passed, score, details }
}
