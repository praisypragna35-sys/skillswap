const POINTS_PER_SESSION = 50
const POINTS_PER_REVIEW = 10

export function calculateSessionPoints(): number {
  return POINTS_PER_SESSION
}

export function calculateReviewPoints(): number {
  return POINTS_PER_REVIEW
}

export function getLevel(points: number): { level: number; title: string } {
  if (points >= 5000) return { level: 10, title: "Grand Master" }
  if (points >= 3000) return { level: 9, title: "Expert Mentor" }
  if (points >= 2000) return { level: 8, title: "Senior Mentor" }
  if (points >= 1000) return { level: 7, title: "Mentor" }
  if (points >= 500) return { level: 6, title: "Advanced Learner" }
  if (points >= 300) return { level: 5, title: "Intermediate" }
  if (points >= 200) return { level: 4, title: "Apprentice" }
  if (points >= 100) return { level: 3, title: "Beginner" }
  if (points >= 50) return { level: 2, title: "Novice" }
  return { level: 1, title: "Newcomer" }
}

export function nextLevelPoints(points: number): number {
  if (points < 50) return 50
  if (points < 100) return 100
  if (points < 200) return 200
  if (points < 300) return 300
  if (points < 500) return 500
  if (points < 1000) return 1000
  if (points < 2000) return 2000
  if (points < 3000) return 3000
  if (points < 5000) return 5000
  return 5000
}
