import type { Store } from "./auth"

export const storeService = {
  getAllStores: (): Store[] => {
    return JSON.parse(localStorage.getItem("stores") || "[]")
  },

  getStoreById: (id: string): Store | null => {
    const stores = storeService.getAllStores()
    return stores.find((store) => store.id === id) || null
  },

  getStoresByOwner: (ownerId: string): Store[] => {
    const stores = storeService.getAllStores()
    return stores.filter((store) => store.ownerId === ownerId)
  },

  createStore: (storeData: Omit<Store, "id" | "createdAt" | "averageRating" | "totalRatings">): Store => {
    const stores = storeService.getAllStores()
    const newStore: Store = {
      ...storeData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      averageRating: 0,
      totalRatings: 0,
    }
    stores.push(newStore)
    localStorage.setItem("stores", JSON.stringify(stores))
    return newStore
  },

  updateStore: (storeId: string, updates: Partial<Store>): void => {
    const stores = storeService.getAllStores()
    const index = stores.findIndex((store) => store.id === storeId)
    if (index !== -1) {
      stores[index] = { ...stores[index], ...updates }
      localStorage.setItem("stores", JSON.stringify(stores))
    }
  },

  deleteStore: (storeId: string): void => {
    const stores = storeService.getAllStores()
    const filteredStores = stores.filter((store) => store.id !== storeId)
    localStorage.setItem("stores", JSON.stringify(filteredStores))

    // Also remove all ratings for this store
    const ratings = JSON.parse(localStorage.getItem("ratings") || "[]")
    const filteredRatings = ratings.filter((rating: any) => rating.storeId !== storeId)
    localStorage.setItem("ratings", JSON.stringify(filteredRatings))
  },

  getStoreCategories: (): string[] => {
    return [
      "Restaurant",
      "Retail",
      "Grocery",
      "Electronics",
      "Clothing",
      "Beauty",
      "Health",
      "Automotive",
      "Home & Garden",
      "Sports",
      "Books",
      "Other",
    ]
  },

  updateStoreRating: (storeId: string): void => {
    const ratings = JSON.parse(localStorage.getItem("ratings") || "[]")
    const storeRatings = ratings.filter((rating: any) => rating.storeId === storeId)

    if (storeRatings.length > 0) {
      const totalRating = storeRatings.reduce((sum: number, rating: any) => sum + rating.rating, 0)
      const averageRating = totalRating / storeRatings.length

      storeService.updateStore(storeId, {
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: storeRatings.length,
      })
    } else {
      storeService.updateStore(storeId, {
        averageRating: 0,
        totalRatings: 0,
      })
    }
  },
}
