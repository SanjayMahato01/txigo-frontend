"use client"

import { useState, useEffect, use } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import BlogSidebar from "@/components/blog/blogSidebar";
import DOMPurify from "dompurify";
import { Skeleton } from "@/components/ui/skeleton";

interface BlogImage {
  url: string;
  height: string;
  altTag: string;
}

interface BlogItem {
  heading: string;
  image: BlogImage;
}

interface BlogPost {
  _id: string;
  blogTitle: string;
  author: string;
  blogItems: BlogItem[];
  views: number;
  likes: number;
  category: {
    _id: string;
    categoryName: string;
  };
  createdAt: string;
  updatedAt: string;
  metaData: string;
  urlEndpoint: string;
  tags: string[];
}

export default function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = use(params);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch posts with the specific tag
        const tagResponse = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/tag/${encodeURIComponent(tag)}`
        );

        if (!tagResponse.ok) {
          throw new Error('Failed to fetch tagged posts');
        }

        const tagData = await tagResponse.json();

        // Parse the tags in the response
        const parsedPosts = tagData.data.map((post:any) => {
          try {
            const parsedTags = JSON.parse(post.tags[0].replace(/'/g, '"'));
            return {
              ...post,
              tags: parsedTags
            };
          } catch (e) {
            return {
              ...post,
              tags: []
            };
          }
        });

        setFilteredPosts(parsedPosts);

        // Fetch recent posts for sidebar
        const recentResponse = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/blogs?limit=5`
        );

        if (!recentResponse.ok) {
          throw new Error('Failed to fetch recent posts');
        }

        const recentData = await recentResponse.json();
        setAllPosts(recentData.data || []);

        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch posts");
        setLoading(false);
      }
    };

    fetchData();
  }, [tag]);

  const sanitizeHtml = (html: string) => {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['p', 'a', 'strong', 'em', 'u', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4'],
      ALLOWED_ATTR: ['href', 'target', 'rel']
    });
  };

  const getPlainTextPreview = (html: string, length: number = 100) => {
    const stripped = html.replace(/<[^>]*>?/gm, '');
    return stripped.length > length ? stripped.substring(0, length) + '...' : stripped;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-10 w-1/2" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="aspect-video w-full rounded-t-lg" />
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <div className="lg:col-span-1 space-y-6">
            <Skeleton className="h-[400px] w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive">Error Loading Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button asChild>
              <Link href="/blog">Back to Blog</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <main className="lg:col-span-2">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Posts tagged with: {decodeURIComponent(tag)}</h1>
            <p className="text-muted-foreground">
              {filteredPosts.length > 0
                ? `Showing ${filteredPosts.length} posts tagged with "${decodeURIComponent(tag)}"`
                : `No posts found with tag "${decodeURIComponent(tag)}"`}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPosts.map((post) => (
              <Card key={post._id} className="hover:shadow-lg transition-all duration-300 h-full flex flex-col group">
                <div className="flex flex-col h-full">
                  {post.blogItems.length > 0 && post.blogItems[0].image?.url && (
                    <div className="relative aspect-video overflow-hidden rounded-t-lg">
                      <Image
                        src={post.blogItems[0].image.url}
                        alt={post.blogItems[0].image.altTag || post.blogTitle}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl line-clamp-2">
                      <Link href={`/blog/${post.urlEndpoint}`} className="hover:text-primary transition-colors">
                        {post.blogTitle}
                      </Link>
                    </CardTitle>
                    <CardDescription className="line-clamp-2">
                      {post.metaData ? (
                        <div
                          className="prose prose-sm max-w-none text-muted-foreground"
                          dangerouslySetInnerHTML={{
                            __html: sanitizeHtml(getPlainTextPreview(post.metaData)),
                          }}
                        />
                      ) : (
                        'No description available'
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        {post.author}
                      </span>
                      <span className="mx-2">•</span>
                      <span className="flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(post.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    {post.tags && post.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {post.tags.map((t) => (
                          <Link
                            key={t}
                            href={`/blog/tags/${encodeURIComponent(t)}`}
                            className={`text-xs px-2 py-1 rounded-md transition-colors ${t === tag
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary hover:bg-secondary/80'
                              }`}
                          >
                            #{t}
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="mt-auto">
                    <div className="flex w-full justify-between items-center">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          {post.views}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                          {post.likes}
                        </span>
                      </div>
                      <Button asChild variant="secondary" size="sm">
                        <Link href={`/blog/${post.urlEndpoint}`}>
                          Read More
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </Link>
                      </Button>
                    </div>
                  </CardFooter>
                </div>
              </Card>
            ))}
          </div>

          {filteredPosts.length === 0 && (
            <Card className="text-center py-12">
              <CardHeader>
                <CardTitle>No posts found with this tag</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Try browsing our <Link href="/blog" className="text-primary hover:underline">blog</Link> for other interesting content.
                </p>
              </CardContent>
            </Card>
          )}
        </main>

        {/* Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <BlogSidebar
            recentPosts={allPosts.map((post) => ({
              _id: post._id,
              blogTitle: post.blogTitle,
              urlEndpoint: post.urlEndpoint,
              metaData: post.metaData,
              author: post.author,
              views: post.views,
              likes: post.likes,
              blogItems: post.blogItems,
              createdAt: post.createdAt,
              updatedAt: post.updatedAt,
              category: post.category
                ? {
                  _id: post.category._id,
                  name: post.category.categoryName,
                }
                : undefined,
              tags: post.tags
            }))}
          />
        </aside>
      </div>
    </div>
  );
}