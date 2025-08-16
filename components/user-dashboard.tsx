"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/auth-context"
import type { Store } from "@/lib/auth"
import { storeService } from "@/lib/store-service"
import { ratingService } from "@/lib/rating-service"
import { RatingForm } from "@/components/rating-form"
import { RatingList } from "@/components/rating-list"
import { Search, Star, MapPin, StoreIcon, LogOut, Filter } from "lucide-react"

export function UserDashboard() {
  const { user, logout } = useAuth()
  const [stores, setStores] = useState<Store[]>([])
  const [filteredStores, setFilteredStores] = useState<Store[]>([])
  const [selectedStore, setSelectedStore] = useState<Store | null>(null)
  const [isStoreDetailOpen, setIsStoreDetailOpen] = useState(false)
  const [showRatingForm, setShowRatingForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const [userHasRated, setUserHasRated] = useState(false)

  useEffect(() => {
    loadStores()
  }, [])

  useEffect(() => {
    filterAndSortStores()
  }, [stores, searchTerm, selectedCategory, sortBy])

  useEffect(() => {
    if (selectedStore && user) {
      const existingRating = ratingService.getUserRatingForStore(user.id, selectedStore.id)
      setUserHasRated(!!existingRating)
    }
  }, [selectedStore, user])

  const loadStores = () => {
    const allStores = storeService.getAllStores()
    setStores(allStores)
  }

  const filterAndSortStores = () => {
    let filtered = [...stores]

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (store) =>
          store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.address.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((store) => store.category === selectedCategory)
    }

    // Sort stores
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "rating":
          return b.averageRating - a.averageRating
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        default:
          return 0
      }
    })

    setFilteredStores(filtered)
  }

  const handleStoreClick = (store: Store) => {
    setSelectedStore(store)
    setIsStoreDetailOpen(true)
    setShowRatingForm(false)
  }

  const handleRatingSubmitted = () => {
    setShowRatingForm(false)
    loadStores() // Reload to get updated ratings
    if (selectedStore) {
      // Update the selected store with new rating data
      const updatedStore = storeService.getStoreById(selectedStore.id)
      if (updatedStore) {
        setSelectedStore(updatedStore)
      }
    }
    setUserHasRated(true)
  }

  const handleRateStore = () => {
    if (userHasRated) {
      alert("You have already rated this store")
      return
    }
    setShowRatingForm(true)
  }

  const renderStarRating = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="h-4 w-4 fill-yellow-400/50 text-yellow-400" />)
    }

    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />)
    }

    return stars
  }

  const categories = storeService.getStoreCategories()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <StoreIcon className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Store Directory</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
              <Badge variant="secondary">User</Badge>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Section */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search stores by name, description, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name A-Z</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="newest">Newest First</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mb-6">
          <p className="text-sm text-gray-600">
            Showing {filteredStores.length} of {stores.length} stores
            {searchTerm && ` for "${searchTerm}"`}
            {selectedCategory !== "all" && ` in ${selectedCategory}`}
          </p>
        </div>

        {/* Store Grid */}
        {filteredStores.length === 0 ? (
          <div className="text-center py-12">
            <StoreIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No stores found</h3>
            <p className="text-gray-600">
              {searchTerm || selectedCategory !== "all"
                ? "Try adjusting your search or filter criteria"
                : "No stores have been added yet"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStores.map((store) => (
              <Card
                key={store.id}
                className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
                onClick={() => handleStoreClick(store)}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{store.name}</CardTitle>
                      <CardDescription className="mt-1">
                        <Badge variant="outline" className="text-xs">
                          {store.category}
                        </Badge>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{store.description}</p>

                  <div className="flex items-center mb-2">
                    <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                    <span className="text-sm text-gray-600 truncate">{store.address}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex mr-2">{renderStarRating(store.averageRating)}</div>
                      <span className="text-sm text-gray-600">
                        {store.averageRating.toFixed(1)} ({store.totalRatings} reviews)
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={isStoreDetailOpen} onOpenChange={setIsStoreDetailOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedStore && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedStore.name}</DialogTitle>
                <DialogDescription>
                  <Badge variant="outline">{selectedStore.category}</Badge>
                </DialogDescription>
              </DialogHeader>

              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details">Store Details</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews ({selectedStore.totalRatings})</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Description</h4>
                    <p className="text-sm text-gray-600">{selectedStore.description}</p>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Address</h4>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600">{selectedStore.address}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Rating</h4>
                    <div className="flex items-center">
                      <div className="flex mr-3">{renderStarRating(selectedStore.averageRating)}</div>
                      <span className="text-sm text-gray-600">
                        {selectedStore.averageRating.toFixed(1)} out of 5 stars ({selectedStore.totalRatings} reviews)
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Store Information</h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Added: {new Date(selectedStore.createdAt).toLocaleDateString()}</p>
                      <p>Store ID: {selectedStore.id}</p>
                    </div>
                  </div>

                  {showRatingForm && user && (
                    <div className="border-t pt-4">
                      <RatingForm
                        store={selectedStore}
                        userId={user.id}
                        onRatingSubmitted={handleRatingSubmitted}
                        onCancel={() => setShowRatingForm(false)}
                      />
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="reviews">
                  <RatingList storeId={selectedStore.id} />
                </TabsContent>
              </Tabs>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsStoreDetailOpen(false)}>
                  Close
                </Button>
                {!showRatingForm && (
                  <Button onClick={handleRateStore} disabled={userHasRated}>
                    <Star className="h-4 w-4 mr-2" />
                    {userHasRated ? "Already Rated" : "Rate Store"}
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
