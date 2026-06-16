import type { User, ConnectionRequest, Message, Conversation, Session, Notification, Resource } from "@/types"
import { getSeedUsers } from "./seed-data"

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : fallback
  } catch {
    return fallback
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(value))
}

export const store = {
  getUsers: () => getItem<User[]>("skillswap_users", []),
  setUsers: (users: User[]) => setItem("skillswap_users", users),

  getUser: (id: string) => store.getUsers().find((u) => u.id === id),

  getUserByEmail: (email: string) => store.getUsers().find((u) => u.email === email),

  addUser: (user: User) => {
    const users = store.getUsers()
    users.push(user)
    store.setUsers(users)
  },

  updateUser: (id: string, updates: Partial<User>) => {
    const users = store.getUsers()
    const idx = users.findIndex((u) => u.id === id)
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates }
      store.setUsers(users)
    }
  },

  getRequests: () => getItem<ConnectionRequest[]>("skillswap_requests", []),
  setRequests: (r: ConnectionRequest[]) => setItem("skillswap_requests", r),

  addRequest: (req: ConnectionRequest) => {
    const requests = store.getRequests()
    requests.push(req)
    store.setRequests(requests)
  },

  updateRequest: (id: string, updates: Partial<ConnectionRequest>) => {
    const requests = store.getRequests()
    const idx = requests.findIndex((r) => r.id === id)
    if (idx !== -1) {
      requests[idx] = { ...requests[idx], ...updates }
      store.setRequests(requests)
    }
  },

  getConversations: () => getItem<Conversation[]>("skillswap_conversations", []),
  setConversations: (c: Conversation[]) => setItem("skillswap_conversations", c),

  getMessages: (conversationId: string) =>
    getItem<Message[]>(`skillswap_messages_${conversationId}`, []),
  setMessages: (conversationId: string, msgs: Message[]) =>
    setItem(`skillswap_messages_${conversationId}`, msgs),

  addMessage: (conversationId: string, msg: Message) => {
    const msgs = store.getMessages(conversationId)
    msgs.push(msg)
    store.setMessages(conversationId, msgs)
  },

  getSessions: () => getItem<Session[]>("skillswap_sessions", []),
  setSessions: (s: Session[]) => setItem("skillswap_sessions", s),

  addSession: (session: Session) => {
    const sessions = store.getSessions()
    sessions.push(session)
    store.setSessions(sessions)
  },

  updateSession: (id: string, updates: Partial<Session>) => {
    const sessions = store.getSessions()
    const idx = sessions.findIndex((s) => s.id === id)
    if (idx !== -1) {
      sessions[idx] = { ...sessions[idx], ...updates }
      store.setSessions(sessions)
    }
  },

  getNotifications: (userId: string) =>
    getItem<Notification[]>(`skillswap_notifications_${userId}`, []),
  setNotifications: (userId: string, n: Notification[]) =>
    setItem(`skillswap_notifications_${userId}`, n),

  addNotification: (userId: string, notification: Notification) => {
    const notifications = store.getNotifications(userId)
    notifications.unshift(notification)
    store.setNotifications(userId, notifications)
  },

  markNotificationRead: (userId: string, notificationId: string) => {
    const notifications = store.getNotifications(userId)
    const idx = notifications.findIndex((n) => n.id === notificationId)
    if (idx !== -1) {
      notifications[idx].read = true
      store.setNotifications(userId, notifications)
    }
  },

  getResources: () => getItem<Resource[]>("skillswap_resources", []),
  setResources: (r: Resource[]) => setItem("skillswap_resources", r),

  addResource: (resource: Resource) => {
    const resources = store.getResources()
    resources.push(resource)
    store.setResources(resources)
  },

  getResourcesByUser: (userId: string) =>
    store.getResources().filter((r) => r.userId === userId),

  ensureSeeded: () => {
    if (typeof window === "undefined") return
    const seeded = getItem<boolean>("skillswap_seeded", false)
    if (!seeded) {
      const existing = store.getUsers()
      const seedUsers = getSeedUsers()
      const newUsers = seedUsers.filter((s) => !existing.find((e) => e.id === s.id))
      if (newUsers.length > 0) {
        store.setUsers([...existing, ...newUsers])
      }
      setItem("skillswap_seeded", true)
    }
  },
}
