import { generateId } from "./utils"
import type { User, Skill } from "@/types"
import bcrypt from "bcryptjs"

const demoVideos: Record<string, string> = {
  "React": "https://www.youtube.com/embed/w7ejDZ8SWv8",
  "Python": "https://www.youtube.com/embed/rfscVS0vtbw",
  "UI/UX": "https://www.youtube.com/embed/c9Wg6CbYlJw",
  "Guitar": "https://www.youtube.com/embed/akolqB8DPC8",
  "JavaScript": "https://www.youtube.com/embed/W6NZfCO5SIk",
  "Photography": "https://www.youtube.com/embed/V7z7BAZdt2M",
  "Data Science": "https://www.youtube.com/embed/ua-CiDNNj30",
  "Public Speaking": "https://www.youtube.com/embed/2mRGGN4E2HY",
}

function makeSkill(name: string, category: string, authStatus: "verified" | "pending" = "verified"): Skill {
  const certId = generateId()
  return {
    id: generateId(),
    name,
    category,
    certifications: [
      { id: certId, title: `Professional ${name} Certification`, issuer: "SkillSwap Institute", fileUrl: "" },
      { id: generateId(), title: `Advanced ${name} Masterclass`, issuer: "Tech Academy", fileUrl: "" },
    ],
    demoVideoUrl: demoVideos[name] || "",
    githubLinks: [`https://github.com/demo/${name.toLowerCase().replace(/\s+/g, "-")}`],
    pastWorkLinks: [`https://portfolio.dev/${name.toLowerCase().replace(/\s+/g, "-")}`],
    authStatus,
  }
}

function seedPassword(): string {
  return bcrypt.hashSync("password123", 10)
}

export function getSeedUsers(): User[] {
  const pwd = seedPassword()

  return [
    {
      id: "seed-user-1",
      email: "alice@skillswap.dev",
      password: pwd,
      name: "Alice Chen",
      bio: "Full-stack developer with 5+ years of experience. Love teaching React and Python to beginners. Let's grow together!",
      role: "tutor",
      avatar: "",
      skills: [makeSkill("React", "Frontend"), makeSkill("Python", "Backend")],
      skillsWanted: [makeSkill("UI/UX", "Design")],
      rating: 4.9,
      reviewCount: 28,
      reviews: [
        { id: generateId(), fromUserId: "seed-user-2", fromUserName: "Bob Martinez", rating: 5, comment: "Alice is an amazing React teacher! She explained hooks so clearly.", createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
        { id: generateId(), fromUserId: "seed-user-3", fromUserName: "Carol Smith", rating: 5, comment: "Learned Python from Alice in just 2 weeks. Highly recommend!", createdAt: new Date(Date.now() - 86400000 * 7).toISOString() },
      ],
      creditPoints: 2450,
      createdAt: new Date(Date.now() - 86400000 * 120).toISOString(),
    },
    {
      id: "seed-user-2",
      email: "bob@skillswap.dev",
      password: pwd,
      name: "Bob Martinez",
      bio: "Creative designer turned developer. I teach UI/UX design and JavaScript. Design thinking advocate.",
      role: "swapper",
      avatar: "",
      skills: [makeSkill("UI/UX", "Design"), makeSkill("JavaScript", "Frontend")],
      skillsWanted: [makeSkill("Data Science", "Data")],
      rating: 4.8,
      reviewCount: 19,
      reviews: [
        { id: generateId(), fromUserId: "seed-user-1", fromUserName: "Alice Chen", rating: 5, comment: "Bob's UI/UX lessons are incredibly practical!", createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
        { id: generateId(), fromUserId: "seed-user-4", fromUserName: "Diana Patel", rating: 4, comment: "Great JavaScript mentor. Very patient and thorough.", createdAt: new Date(Date.now() - 86400000 * 10).toISOString() },
      ],
      creditPoints: 1820,
      createdAt: new Date(Date.now() - 86400000 * 90).toISOString(),
    },
    {
      id: "seed-user-3",
      email: "carol@skillswap.dev",
      password: pwd,
      name: "Carol Smith",
      bio: "Professional musician and guitarist for 10+ years. Teaching guitar, music theory, and performance skills.",
      role: "tutor",
      avatar: "",
      skills: [makeSkill("Guitar", "Music"), makeSkill("Public Speaking", "Soft Skills")],
      skillsWanted: [makeSkill("Photography", "Arts")],
      rating: 4.7,
      reviewCount: 35,
      reviews: [
        { id: generateId(), fromUserId: "seed-user-1", fromUserName: "Alice Chen", rating: 5, comment: "Carol made learning guitar so fun! Great teacher.", createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
        { id: generateId(), fromUserId: "seed-user-4", fromUserName: "Diana Patel", rating: 5, comment: "Her public speaking tips transformed my presentations!", createdAt: new Date(Date.now() - 86400000 * 15).toISOString() },
      ],
      creditPoints: 3100,
      createdAt: new Date(Date.now() - 86400000 * 200).toISOString(),
    },
    {
      id: "seed-user-4",
      email: "diana@skillswap.dev",
      password: pwd,
      name: "Diana Patel",
      bio: "Data scientist at a Fortune 500 company. I teach Python, Data Science, and machine learning fundamentals.",
      role: "swapper",
      avatar: "",
      skills: [makeSkill("Data Science", "Data"), makeSkill("Python", "Backend")],
      skillsWanted: [makeSkill("Guitar", "Music")],
      rating: 4.9,
      reviewCount: 42,
      reviews: [
        { id: generateId(), fromUserId: "seed-user-3", fromUserName: "Carol Smith", rating: 5, comment: "Diana's data science course was eye-opening! Highly skilled.", createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
        { id: generateId(), fromUserId: "seed-user-2", fromUserName: "Bob Martinez", rating: 5, comment: "She makes complex ML concepts simple. Amazing mentor!", createdAt: new Date(Date.now() - 86400000 * 8).toISOString() },
      ],
      creditPoints: 4200,
      createdAt: new Date(Date.now() - 86400000 * 150).toISOString(),
    },
  ]
}
