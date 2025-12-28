"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

interface VideoPreview {
  file: File;
  url: string;
}

const WebStories = () => {
  const [categoryName, setCategoryName] = useState("");
  const [videos, setVideos] = useState<VideoPreview[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Cleanup preview URLs on unmount or video change
  useEffect(() => {
    return () => {
      videos.forEach((v) => URL.revokeObjectURL(v.url));
    };
  }, [videos]);

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const newFiles = Array.from(e.target.files);
    const validTypes = ["video/mp4", "video/quicktime", "video/webm"];
    const maxSize = 50 * 1024 * 1024; // 50MB

    const validPreviews: VideoPreview[] = [];

    newFiles.forEach((file) => {
      if (!validTypes.includes(file.type)) {
        toast.error(`Unsupported file type: ${file.name}`);
        return;
      }

      if (file.size > maxSize) {
        toast.error(`File too large (max 50MB): ${file.name}`);
        return;
      }

      if (videos.length + validPreviews.length >= 10) {
        toast.error("Maximum 10 videos allowed");
        return;
      }

      validPreviews.push({
        file,
        url: URL.createObjectURL(file),
      });
    });

    if (validPreviews.length === 0) return;

    setVideos((prev) => [...prev, ...validPreviews]);
  };

  const removeVideo = (index: number) => {
    // Revoke the object URL when removing
    URL.revokeObjectURL(videos[index].url);
    setVideos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      toast.error("Please enter a category name");
      return;
    }

    if (videos.length === 0) {
      toast.error("Please select at least one video");
      return;
    }

    const formData = new FormData();
    formData.append("categoryName", categoryName.trim());
    videos.forEach((videoPreview) => {
      formData.append("videos", videoPreview.file);
    });

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/web-stories/add`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!res.ok) {
        const error = await res.json().catch(() => ({
          error: "Upload failed",
        }));
        throw new Error(error.message || error.error || "Upload failed");
      }

      toast.success("Web story uploaded successfully!");
      // Clear form
      setCategoryName("");
      videos.forEach((v) => URL.revokeObjectURL(v.url)); // Revoke before clearing
      setVideos([]);
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleViewAllStories = () => {
    router.push("/admin/web-stories/all-stories"); 
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Web Stories</h1>
        <Button 
          variant="outline" 
          onClick={handleViewAllStories}
        >
          View All Stories
        </Button>
      </div>

      <Card className="shadow-md">
        <CardContent className="py-6">
          <form onSubmit={handleUpload} className="space-y-6">
            <div>
              <Label htmlFor="categoryName">Category Name *</Label>
              <Input
                id="categoryName"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., Nature, Sports"
                required
              />
            </div>

            <div>
              <Label htmlFor="videos">Upload Videos *</Label>
              <div className="flex items-center gap-4">
                <label
                  htmlFor="videos"
                  className="flex-1 border rounded-md px-4 py-10 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <div className="text-center">
                    <p className="font-medium">Click to browse or drag & drop</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      MP4, WebM (Max 50MB each)
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {videos.length}/10 videos selected
                    </p>
                  </div>
                  <input
                    id="videos"
                    name="videos"
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    multiple
                    onChange={handleVideoChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={loading || videos.length === 0}
                className="flex-1"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                    Uploading...
                  </span>
                ) : (
                  `Upload Story (${videos.length} video${
                    videos.length !== 1 ? "s" : ""
                  })`
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {videos.length > 0 && (
        <div className="mt-10 space-y-4">
          <h2 className="text-xl font-semibold">
            Video Previews ({videos.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((videoPreview, index) => (
              <div key={index} className="relative group">
                <video
                  src={videoPreview.url}
                  controls
                  className="w-full h-48 object-cover rounded-lg shadow"
                />
                <button
                  type="button"
                  onClick={() => removeVideo(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove video"
                >
                  <X size={16} />
                </button>
                <div className="mt-1 text-xs text-muted-foreground truncate">
                  {videoPreview.file.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WebStories;