import type { Rating } from "./auth"
import { storeService } from "./store-service"

export const ratingService = {
  getAllRatings: (): Rating[] => {
    return JSON.parse(localStorage.getItem("ratings") || "[]")
  },

  getRatingsByStore: (storeId: string): Rating[] => {
    const ratings = ratingService.getAllRatings()
    return ratings.filter((rating) => rating.storeId === storeId)
  },

  getRatingsByUser: (userId: string): Rating[] => {
    const ratings = ratingService.getAllRatings()
    return ratings.filter((rating) => rating.userId === userId)
  },

  getUserRatingForStore: (userId: string, storeId: string): Rating | null => {
    const ratings = ratingService.getAllRatings()
    return ratings.find((rating) => rating.userId === userId && rating.storeId === storeId) || null
  },

  createRating: (ratingData: Omit<Rating, "id" | "createdAt">): Rating => {
    const ratings = ratingService.getAllRatings()

    // Check if user already rated this store
    const existingRating = ratingService.getUserRatingForStore(ratingData.userId, ratingData.storeId)
    if (existingRating) {
      throw new Error("You have already rated this store")
    }

    const newRating: Rating = {
      ...ratingData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }

    ratings.push(newRating)
    localStorage.setItem("ratings", JSON.stringify(ratings))

    // Update store's average rating
    storeService.updateStoreRating(ratingData.storeId)

    return newRating
  },

  updateRating: (ratingId: string, updates: Partial<Rating>): void => {
    const ratings = ratingService.getAllRatings()
    const index = ratings.findIndex((rating) => rating.id === ratingId)

    if (index !== -1) {
      const oldStoreId = ratings[index].storeId
      ratings[index] = { ...ratings[index], ...updates }
      localStorage.setItem("ratings", JSON.stringify(ratings))

      // Update store's average rating
      storeService.updateStoreRating(oldStoreId)
    }
  },

  deleteRating: (ratingId: string): void => {
    const ratings = ratingService.getAllRatings()
    const ratingToDelete = ratings.find((rating) => rating.id === ratingId)

    if (ratingToDelete) {
      const filteredRatings = ratings.filter((rating) => rating.id !== ratingId)
      localStorage.setItem("ratings", JSON.stringify(filteredRatings))

      // Update store's average rating
      storeService.updateStoreRating(ratingToDelete.storeId)
    }
  },

  getAverageRating: (storeId: string): { average: number; total: number } => {
    const storeRatings = ratingService.getRatingsByStore(storeId)

    if (storeRatings.length === 0) {
      return { average: 0, total: 0 }
    }

    const totalRating = storeRatings.reduce((sum, rating) => sum + rating.rating, 0)
    const average = totalRating / storeRatings.length

    return {
      average: Math.round(average * 10) / 10,
      total: storeRatings.length,
    }
  },
}
