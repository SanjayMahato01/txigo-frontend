"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import toast from "react-hot-toast"
import { Trash2, Edit, X, Upload } from "lucide-react"

interface WebStory {
  _id: string
  categoryName: string
  videos: {
    url: string
    _id?: string
  }[]
  createdAt: string
}

const AllStories = () => {
  const [stories, setStories] = useState<WebStory[]>([])
  const [loading, setLoading] = useState(true)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [currentStory, setCurrentStory] = useState<WebStory | null>(null)
  const [editedCategory, setEditedCategory] = useState("")
  const [videosToRemove, setVideosToRemove] = useState<string[]>([])
  const [newVideos, setNewVideos] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    fetchStories()
  }, [])

  const fetchStories = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/web-stories`)
      const data = await response.json()
      setStories(data.data)
    } catch (error) {
      toast.error("Failed to fetch stories")
      console.error("Error fetching stories:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this story?")
    if (!confirmDelete) return

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/web-stories/${id}`,
        { method: "DELETE" }
      )
      if (!response.ok) throw new Error("Failed to delete story")
      toast.success("Story deleted successfully")
      fetchStories()
    } catch (error) {
      toast.error("Failed to delete story")
      console.error("Error deleting story:", error)
    }
  }

  const openEditModal = (story: WebStory) => {
    setCurrentStory(story)
    setEditedCategory(story.categoryName)
    setVideosToRemove([])
    setNewVideos([])
    setEditModalOpen(true)
  }

  const handleRemoveVideo = (url: string) => {
    setVideosToRemove(prev => [...prev, url])
  }

  const handleAddVideos = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setNewVideos(prev => [...prev, ...files])
    }
  }

  const handleRemoveNewVideo = (index: number) => {
    setNewVideos(prev => prev.filter((_, i) => i !== index))
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentStory) return

    const formData = new FormData()
    formData.append("categoryName", editedCategory)
    videosToRemove.forEach(url => formData.append("videosToRemove", url))
    newVideos.forEach(file => formData.append("videos", file))

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/web-stories/${currentStory._id}`,
        {
          method: "PUT",
          body: formData,
        }
      )

      if (!response.ok) throw new Error("Failed to update story")
      
      toast.success("Story updated successfully")
      setEditModalOpen(false)
      fetchStories()
    } catch (error) {
      toast.error("Failed to update story")
      console.error("Error updating story:", error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">All Web Stories</h1>
        <Button onClick={() => router.push("/admin/web-stories")}>
          Add New Story
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Videos</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stories.length > 0 ? (
              stories.map((story) => (
                <TableRow key={story._id}>
                  <TableCell className="font-medium">
                    {story.categoryName}
                  </TableCell>
                  <TableCell>{story.videos.length}</TableCell>
                  <TableCell>{formatDate(story.createdAt)}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => openEditModal(story)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDelete(story._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  No stories found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Modal with Video Management */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Web Story</DialogTitle>
          </DialogHeader>
          {currentStory && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <Label htmlFor="category">Category Name</Label>
                <Input
                  id="category"
                  value={editedCategory}
                  onChange={(e) => setEditedCategory(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label>Existing Videos</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                  {currentStory.videos
                    .filter(video => !videosToRemove.includes(video.url))
                    .map((video) => (
                      <div key={video.url} className="relative group">
                        <video
                          src={video.url}
                          controls
                          className="w-full h-40 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveVideo(video.url)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <Label>Add New Videos</Label>
                <div className="mt-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAddVideos}
                    accept="video/*"
                    multiple
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Select Videos
                  </Button>
                  
                  {newVideos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                      {newVideos.map((file, index) => (
                        <div key={index} className="relative group">
                          <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                            <span className="text-gray-500">{file.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveNewVideo(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AllStories