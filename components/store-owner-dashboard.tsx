"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/auth-context"
import { type Store, type Rating, authService } from "@/lib/auth"
import { storeService } from "@/lib/store-service"
import { ratingService } from "@/lib/rating-service"
import { StoreIcon, Star, Users, TrendingUp, Edit, Plus, LogOut, BarChart3 } from "lucide-react"

export function StoreOwnerDashboard() {
  const { user, logout } = useAuth()
  const [myStores, setMyStores] = useState<Store[]>([])
  const [selectedStore, setSelectedStore] = useState<Store | null>(null)
  const [storeRatings, setStoreRatings] = useState<Rating[]>([])
  const [isEditStoreOpen, setIsEditStoreOpen] = useState(false)
  const [isCreateStoreOpen, setIsCreateStoreOpen] = useState(false)
  const [editingStore, setEditingStore] = useState<Store | null>(null)
  const [newStore, setNewStore] = useState({
    name: "",
    description: "",
    category: "",
    address: "",
  })
  const [stats, setStats] = useState({
    totalStores: 0,
    totalRatings: 0,
    averageRating: 0,
    recentRatings: 0,
  })

  useEffect(() => {
    if (user) {
      loadMyStores()
    }
  }, [user])

  useEffect(() => {
    if (selectedStore) {
      loadStoreRatings(selectedStore.id)
    }
  }, [selectedStore])

  useEffect(() => {
    calculateStats()
  }, [myStores])

  const loadMyStores = () => {
    if (!user) return
    const stores = storeService.getStoresByOwner(user.id)
    setMyStores(stores)
    if (stores.length > 0 && !selectedStore) {
      setSelectedStore(stores[0])
    }
  }

  const loadStoreRatings = (storeId: string) => {
    const ratings = ratingService.getRatingsByStore(storeId)
    setStoreRatings(ratings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
  }

  const calculateStats = () => {
    const totalStores = myStores.length
    let totalRatings = 0
    let totalRatingSum = 0
    let recentRatings = 0
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    myStores.forEach((store) => {
      const storeRatings = ratingService.getRatingsByStore(store.id)
      totalRatings += storeRatings.length
      totalRatingSum += storeRatings.reduce((sum, rating) => sum + rating.rating, 0)
      recentRatings += storeRatings.filter((rating) => new Date(rating.createdAt) > oneWeekAgo).length
    })

    setStats({
      totalStores,
      totalRatings,
      averageRating: totalRatings > 0 ? totalRatingSum / totalRatings : 0,
      recentRatings,
    })
  }

  const handleCreateStore = () => {
    if (!user || !newStore.name || !newStore.description || !newStore.category || !newStore.address) {
      alert("Please fill in all fields")
      return
    }

    storeService.createStore({
      ...newStore,
      ownerId: user.id,
    })

    loadMyStores()
    setIsCreateStoreOpen(false)
    setNewStore({ name: "", description: "", category: "", address: "" })
  }

  const handleEditStore = (store: Store) => {
    setEditingStore({ ...store })
    setIsEditStoreOpen(true)
  }

  const handleUpdateStore = () => {
    if (!editingStore) return

    storeService.updateStore(editingStore.id, editingStore)
    loadMyStores()
    if (selectedStore?.id === editingStore.id) {
      setSelectedStore(editingStore)
    }
    setIsEditStoreOpen(false)
    setEditingStore(null)
  }

  const handleDeleteStore = (storeId: string) => {
    if (confirm("Are you sure you want to delete this store? This will also delete all associated ratings.")) {
      storeService.deleteStore(storeId)
      loadMyStores()
      if (selectedStore?.id === storeId) {
        setSelectedStore(myStores.length > 1 ? myStores.find((s) => s.id !== storeId) || null : null)
      }
    }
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

  const getUserName = (userId: string) => {
    const users = authService.getAllUsers()
    const foundUser = users.find((u) => u.id === userId)
    return foundUser ? foundUser.name : "Anonymous"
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
              <h1 className="text-xl font-semibold text-gray-900">Store Owner Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
              <Badge variant="default">Store Owner</Badge>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="stores">My Stores</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">My Stores</CardTitle>
                  <StoreIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStores}</div>
                  <p className="text-xs text-muted-foreground">Active stores</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalRatings}</div>
                  <p className="text-xs text-muted-foreground">Customer reviews</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</div>
                  <p className="text-xs text-muted-foreground">Out of 5 stars</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Recent Reviews</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.recentRatings}</div>
                  <p className="text-xs text-muted-foreground">This week</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your stores and business</CardDescription>
              </CardHeader>
              <CardContent className="flex gap-4">
                <Button onClick={() => setIsCreateStoreOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Store
                </Button>
                <Button variant="outline">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Analytics
                </Button>
              </CardContent>
            </Card>

            {/* Recent Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
                <CardDescription>Latest customer feedback across all your stores</CardDescription>
              </CardHeader>
              <CardContent>
                {stats.totalRatings === 0 ? (
                  <p className="text-gray-600 text-center py-4">No reviews yet</p>
                ) : (
                  <div className="space-y-4">
                    {myStores.slice(0, 3).map((store) => {
                      const recentRatings = ratingService.getRatingsByStore(store.id).slice(0, 2)
                      return recentRatings.map((rating) => (
                        <div key={rating.id} className="border-b pb-3 last:border-b-0">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="font-medium text-sm">{store.name}</span>
                              <span className="text-gray-500 text-sm ml-2">by {getUserName(rating.userId)}</span>
                            </div>
                            <div className="flex items-center">
                              <div className="flex mr-2">{renderStarRating(rating.rating)}</div>
                              <span className="text-sm text-gray-600">{rating.rating}/5</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-700">{rating.comment}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(rating.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stores" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>My Stores</CardTitle>
                  <CardDescription>Manage your store listings</CardDescription>
                </div>
                <Button onClick={() => setIsCreateStoreOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Store
                </Button>
              </CardHeader>
              <CardContent>
                {myStores.length === 0 ? (
                  <div className="text-center py-8">
                    <StoreIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No stores yet</h3>
                    <p className="text-gray-600 mb-4">Create your first store to get started</p>
                    <Button onClick={() => setIsCreateStoreOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Store
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Reviews</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {myStores.map((store) => (
                        <TableRow key={store.id}>
                          <TableCell className="font-medium">{store.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{store.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <Star className="h-4 w-4 text-yellow-400 mr-1" />
                              {store.averageRating.toFixed(1)}
                            </div>
                          </TableCell>
                          <TableCell>{store.totalRatings}</TableCell>
                          <TableCell>{new Date(store.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button variant="outline" size="sm" onClick={() => handleEditStore(store)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="destructive" size="sm" onClick={() => handleDeleteStore(store.id)}>
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <div className="flex gap-4 mb-6">
              <Select
                value={selectedStore?.id || ""}
                onValueChange={(value) => {
                  const store = myStores.find((s) => s.id === value)
                  setSelectedStore(store || null)
                }}
              >
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select a store" />
                </SelectTrigger>
                <SelectContent>
                  {myStores.map((store) => (
                    <SelectItem key={store.id} value={store.id}>
                      {store.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedStore ? (
              <Card>
                <CardHeader>
                  <CardTitle>Reviews for {selectedStore.name}</CardTitle>
                  <CardDescription>
                    {storeRatings.length} total reviews • Average: {selectedStore.averageRating.toFixed(1)}/5
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {storeRatings.length === 0 ? (
                    <div className="text-center py-8">
                      <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                      <p className="text-gray-600">Your customers haven't left any reviews for this store yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {storeRatings.map((rating) => (
                        <div key={rating.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center">
                              <span className="font-medium">{getUserName(rating.userId)}</span>
                              <Badge variant="outline" className="ml-2 text-xs">
                                {new Date(rating.createdAt).toLocaleDateString()}
                              </Badge>
                            </div>
                            <div className="flex items-center">
                              <div className="flex mr-2">{renderStarRating(rating.rating)}</div>
                              <span className="text-sm text-gray-600">{rating.rating}/5</span>
                            </div>
                          </div>
                          <p className="text-gray-700">{rating.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-600">Select a store to view its reviews</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Store Analytics</CardTitle>
                <CardDescription>Performance insights for your stores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-4">Store Performance</h4>
                    <div className="space-y-3">
                      {myStores.map((store) => (
                        <div key={store.id} className="flex justify-between items-center p-3 border rounded">
                          <div>
                            <span className="font-medium">{store.name}</span>
                            <p className="text-sm text-gray-600">{store.category}</p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center">
                              <Star className="h-4 w-4 text-yellow-400 mr-1" />
                              <span className="font-medium">{store.averageRating.toFixed(1)}</span>
                            </div>
                            <p className="text-sm text-gray-600">{store.totalRatings} reviews</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-4">Summary</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>Total Stores:</span>
                        <span className="font-medium">{stats.totalStores}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Reviews:</span>
                        <span className="font-medium">{stats.totalRatings}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Overall Average:</span>
                        <span className="font-medium">{stats.averageRating.toFixed(1)}/5</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Recent Reviews:</span>
                        <span className="font-medium">{stats.recentRatings} this week</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Store Dialog */}
      <Dialog open={isCreateStoreOpen} onOpenChange={setIsCreateStoreOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Store</DialogTitle>
            <DialogDescription>Add a new store to your business</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storeName">Store Name</Label>
                <Input
                  id="storeName"
                  value={newStore.name}
                  onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                  placeholder="Enter store name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeCategory">Category</Label>
                <Select
                  value={newStore.category}
                  onValueChange={(value) => setNewStore({ ...newStore, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="storeAddress">Address</Label>
              <Input
                id="storeAddress"
                value={newStore.address}
                onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
                placeholder="Enter store address"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="storeDescription">Description</Label>
              <Textarea
                id="storeDescription"
                value={newStore.description}
                onChange={(e) => setNewStore({ ...newStore, description: e.target.value })}
                placeholder="Enter store description"
                rows={3}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsCreateStoreOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateStore}>Create Store</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Store Dialog */}
      <Dialog open={isEditStoreOpen} onOpenChange={setIsEditStoreOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Store</DialogTitle>
            <DialogDescription>Update your store information</DialogDescription>
          </DialogHeader>
          {editingStore && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editStoreName">Store Name</Label>
                  <Input
                    id="editStoreName"
                    value={editingStore.name}
                    onChange={(e) => setEditingStore({ ...editingStore, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editStoreCategory">Category</Label>
                  <Select
                    value={editingStore.category}
                    onValueChange={(value) => setEditingStore({ ...editingStore, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editStoreAddress">Address</Label>
                <Input
                  id="editStoreAddress"
                  value={editingStore.address}
                  onChange={(e) => setEditingStore({ ...editingStore, address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editStoreDescription">Description</Label>
                <Textarea
                  id="editStoreDescription"
                  value={editingStore.description}
                  onChange={(e) => setEditingStore({ ...editingStore, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsEditStoreOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateStore}>Save Changes</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
