import Fuse from "fuse.js"
import type { User } from "@/types"

let fuseInstance: Fuse<User> | null = null

export function searchUsers(users: User[], query: string): User[] {
  if (!query.trim()) return users

  if (!fuseInstance) {
    fuseInstance = new Fuse(users, {
      keys: [
        { name: "name", weight: 2 },
        { name: "skills.name", weight: 1.5 },
        { name: "bio", weight: 1 },
        { name: "role", weight: 1 },
      ],
      threshold: 0.4,
    })
  }

  fuseInstance.setCollection(users)
  return fuseInstance.search(query).map((r) => r.item)
}
