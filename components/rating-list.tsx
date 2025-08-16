"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, User } from "lucide-react"
import { ratingService } from "@/lib/rating-service"
import { authService } from "@/lib/auth"
import type { Rating } from "@/lib/auth"

interface RatingListProps {
  storeId: string
}

export function RatingList({ storeId }: RatingListProps) {
  const [ratings, setRatings] = useState<Rating[]>([])
  const [users, setUsers] = useState<{ [key: string]: string }>({})

  useEffect(() => {
    loadRatings()
  }, [storeId])

  const loadRatings = () => {
    const storeRatings = ratingService.getRatingsByStore(storeId)
    setRatings(storeRatings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))

    // Load user names
    const allUsers = authService.getAllUsers()
    const userMap: { [key: string]: string } = {}
    allUsers.forEach((user) => {
      userMap[user.id] = user.name
    })
    setUsers(userMap)
  }

  const renderStarRating = (rating: number) => {
    const stars = []
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star key={i} className={`h-4 w-4 ${i <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />,
      )
    }
    return stars
  }

  if (ratings.length === 0) {
    return (
      <div className="text-center py-8">
        <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
        <p className="text-gray-600">Be the first to review this store!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Customer Reviews ({ratings.length})</h3>
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {ratings.map((rating) => (
          <Card key={rating.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="font-medium text-sm">{users[rating.userId] || "Anonymous"}</span>
                  <Badge variant="outline" className="text-xs">
                    {new Date(rating.createdAt).toLocaleDateString()}
                  </Badge>
                </div>
                <div className="flex items-center">
                  <div className="flex mr-2">{renderStarRating(rating.rating)}</div>
                  <span className="text-sm text-gray-600">{rating.rating}/5</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-gray-700">{rating.comment}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
