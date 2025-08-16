export interface User {
  id: string
  email: string
  password: string
  role: "admin" | "user" | "store_owner"
  name: string
  createdAt: string
}

export interface Store {
  id: string
  name: string
  description: string
  category: string
  address: string
  ownerId: string
  createdAt: string
  averageRating: number
  totalRatings: number
}

export interface Rating {
  id: string
  storeId: string
  userId: string
  rating: number
  comment: string
  createdAt: string
}

// Mock data initialization
const initializeData = () => {
  if (typeof window === "undefined") return

  // Initialize with admin user if no users exist
  const users = JSON.parse(localStorage.getItem("users") || "[]")
  if (users.length === 0) {
    const adminUser: User = {
      id: "1",
      email: "admin@store.com",
      password: "admin123",
      role: "admin",
      name: "System Administrator",
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem("users", JSON.stringify([adminUser]))
  }

  // Initialize empty stores and ratings if they don't exist
  if (!localStorage.getItem("stores")) {
    localStorage.setItem("stores", JSON.stringify([]))
  }
  if (!localStorage.getItem("ratings")) {
    localStorage.setItem("ratings", JSON.stringify([]))
  }
}

export const authService = {
  login: (email: string, password: string): User | null => {
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]")
    const user = users.find((u) => u.email === email && u.password === password)
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user))
      return user
    }
    return null
  },

  register: (userData: Omit<User, "id" | "createdAt">): User => {
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]")
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    users.push(newUser)
    localStorage.setItem("users", JSON.stringify(users))
    return newUser
  },

  logout: () => {
    localStorage.removeItem("currentUser")
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem("currentUser")
    return userStr ? JSON.parse(userStr) : null
  },

  getAllUsers: (): User[] => {
    return JSON.parse(localStorage.getItem("users") || "[]")
  },

  updateUser: (userId: string, updates: Partial<User>): void => {
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]")
    const index = users.findIndex((u) => u.id === userId)
    if (index !== -1) {
      users[index] = { ...users[index], ...updates }
      localStorage.setItem("users", JSON.stringify(users))
    }
  },

  deleteUser: (userId: string): void => {
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]")
    const filteredUsers = users.filter((u) => u.id !== userId)
    localStorage.setItem("users", JSON.stringify(filteredUsers))
  },
}

// Initialize data when module loads
if (typeof window !== "undefined") {
  initializeData()
}
