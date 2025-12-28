"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import Image from "next/image";
import BlogSidebar from "@/components/blog/blogSidebar";

interface StoryImage {
  url: string;
  _id: string;
}

interface WebStory {
  _id: string;
  categoryName: string;
  videos: StoryImage[];
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  data: WebStory[];
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    pages?: number;
  };
}

const WebStoriesPage = () => {
  const [stories, setStories] = useState<WebStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total: 0,
    pages: 1,
  });

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    const fetchStories = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/web-stories?page=${pagination.page}&limit=${pagination.limit}`
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: ApiResponse = await response.json();
        setStories(data.data || []);

        if (data.meta) {
          setPagination({
            page: data.meta.page || 1,
            limit: data.meta.limit || 8,
            total: data.meta.total || 0,
            pages: data.meta.pages || 1,
          });
        }

        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch stories");
        setLoading(false);
      }
    };

    fetchStories();
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    Object.values(videoRefs.current).forEach((video) => {
      if (video) video.pause();
    });
  }, [stories]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const isImage = (url: string) =>
    url.match(/\.(jpeg|jpg|png|gif|webp)$/i) !== null;

  const isVideo = (url: string) =>
    url.match(/\.(mp4|webm|ogg)$/i) !== null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content */}
        <main className="lg:col-span-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Web Stories</h1>
            <p className="text-muted-foreground">Discover our latest visual stories</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-xl" />
              ))}
            </div>
          ) : error ? (
            <Card className="text-center py-12">
              <CardHeader>
                <CardTitle>Error Loading Stories</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{error}</p>
              </CardContent>
              <CardFooter className="flex justify-center">
                <Button onClick={() => window.location.reload()}>Retry</Button>
              </CardFooter>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {stories.map((story) => (
                  <Link
                    key={story._id}
                    href={`/blog/web-stories/${story._id}`}
                    className="group aspect-[3/4] relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
                  >
                    {story.videos?.length > 0 && (
                      <>
                        {isVideo(story.videos[0].url) ? (
                          <div className="absolute inset-0">
                            <video
                              ref={(el) => {
                                videoRefs.current[story._id] = el;
                              }}
                              className="absolute inset-0 w-full h-full object-cover"
                              muted
                              playsInline
                              preload="metadata"
                            >
                              <source
                                src={story.videos[0].url}
                                type={`video/${story.videos[0].url.split(".").pop()}`}
                              />
                              Your browser does not support the video tag.
                            </video>
                            <div className="absolute inset-0 bg-black/20" />
                          </div>
                        ) : isImage(story.videos[0].url) ? (
                          <Image
                            src={story.videos[0].url}
                            alt={story.categoryName}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            priority={false}
                            unoptimized={true}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.onerror = null;
                              target.src = "/placeholder-story.jpg";
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500">Unsupported Media</span>
                          </div>
                        )}
                      </>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-white font-semibold line-clamp-2">
                        {story.categoryName}
                      </h3>
                      <div className="flex items-center mt-2 text-white/80 text-sm">
                        <span>
                          {new Date(story.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        {story.videos?.length > 1 && (
                          <span className="ml-2 bg-white/20 px-2 py-1 rounded-full text-xs">
                            +{story.videos.length - 1} more
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {stories.length === 0 && (
                <Card className="text-center py-12">
                  <CardHeader>
                    <CardTitle>No stories found</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      Check back later for new stories.
                    </p>
                  </CardContent>
                </Card>
              )}

              {pagination.pages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page === 1}
                    onClick={() => handlePageChange(pagination.page - 1)}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={pagination.page === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page === pagination.pages}
                    onClick={() => handlePageChange(pagination.page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </main>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <BlogSidebar
            recentPosts={stories.slice(0, 5).map((story) => ({
              _id: story._id,
              blogTitle: story.categoryName,
              urlEndpoint: story._id,
              metaData: "",
              author: "",
              views: 0,
              likes: 0,
              blogItems: story.videos.map((v) => ({
                heading: story.categoryName,
                image: {
                  url: v.url,
                  height: "100%",
                  altTag: story.categoryName,
                },
              })),
              createdAt: story.createdAt,
              updatedAt: story.updatedAt,
              category: {
                _id: story._id,
                name: story.categoryName,
              },
            }))}
          />
        </aside>
      </div>
    </div>
  );
};

export default WebStoriesPage;
