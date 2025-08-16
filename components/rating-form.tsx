"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Star } from "lucide-react"
import { ratingService } from "@/lib/rating-service"
import type { Store } from "@/lib/auth"

interface RatingFormProps {
  store: Store
  userId: string
  onRatingSubmitted: () => void
  onCancel: () => void
}

export function RatingForm({ store, userId, onRatingSubmitted, onCancel }: RatingFormProps) {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleStarClick = (starRating: number) => {
    setRating(starRating)
  }

  const handleStarHover = (starRating: number) => {
    setHoveredRating(starRating)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSubmitting(true)

    if (rating === 0) {
      setError("Please select a rating")
      setIsSubmitting(false)
      return
    }

    if (!comment.trim()) {
      setError("Please write a comment")
      setIsSubmitting(false)
      return
    }

    try {
      await ratingService.createRating({
        storeId: store.id,
        userId,
        rating,
        comment: comment.trim(),
      })

      onRatingSubmitted()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit rating")
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStars = () => {
    const stars = []
    const displayRating = hoveredRating || rating

    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          type="button"
          className="focus:outline-none"
          onClick={() => handleStarClick(i)}
          onMouseEnter={() => handleStarHover(i)}
          onMouseLeave={() => setHoveredRating(0)}
        >
          <Star
            className={`h-8 w-8 transition-colors ${
              i <= displayRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-400"
            }`}
          />
        </button>,
      )
    }

    return stars
  }

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-base font-medium">Rate {store.name}</Label>
        <div className="flex items-center mt-2">
          {renderStars()}
          <span className="ml-3 text-sm text-gray-600">
            {rating > 0 ? `${rating} out of 5 stars` : "Click to rate"}
          </span>
        </div>
      </div>

      <div>
        <Label htmlFor="comment">Your Review</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this store..."
          rows={4}
          className="mt-1"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Rating"}
        </Button>
      </div>
    </div>
  )
}
