"use client"

import { useState, useEffect, use } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import BlogSidebar, { SidebarSkeleton } from "@/components/blog/blogSidebar";
import DOMPurify from "dompurify";
import Head from "next/head";

interface BlogImage {
  url?: string;
  height?: string;
  width?: string;
  altTag?: string;
}

interface BlogItem {
  heading: string;
  content?: string;
  image?: BlogImage;
}

interface BlogPost {
  _id: string;
  blogTitle: string;
  urlEndpoint: string;
  metaData: string;
  author: string;
  views: number;
  likes: number;
  likedBy?: string[];
  blogItems?: BlogItem[];
  tags?: string[]; // Add this line
  createdAt: string;
  updatedAt: string;
  visiblity?: boolean;
  category?: {
    _id: string;
    categoryName: string;
  };
  orderNumber?: string;
  categoryOrderNumber?: string;
}

export default function SingleBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentPosts, setRecentPosts] = useState<BlogPost[]>([]);
  const [hasLiked, setHasLiked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);

  const parseMetaData = (metaString: string) => {
    try {
      return JSON.parse(metaString);
    } catch (e) {
      return {
        title: "",
        description: "",
        keywords: []
      };
    }
  };

  const cleanContent = (html: string) => {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['p', 'a', 'strong', 'em', 'u', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'img'],
      ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'class', 'style', 'width', 'height']
    });
  };

useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // First fetch the main post
      const postResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/blogs/url/${id}`);
      
      if (!postResponse.ok) {
        const errorData = await postResponse.json();
        throw new Error(errorData.message || 'Failed to fetch post');
      }

      const postData = await postResponse.json();
      setPost(postData.data);
   
      // Prepare fetch requests
      const fetchRequests = [
        fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/blogs?limit=5`)
      ];
     

        fetchRequests.push(
          fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/category/${postData.data.category}`)
        );

      const [recentResponse, relatedResponse] = await Promise.all(fetchRequests);
      console.log(recentResponse,"thit is ")
      if (!recentResponse.ok) {
        throw new Error('Failed to fetch recent posts');
      }
      
      const recentData = await recentResponse.json();
      setRecentPosts(recentData.data || []);

      // Handle related posts if they were fetched
      if (relatedResponse) {
        if (!relatedResponse.ok) {
          throw new Error('Failed to fetch related posts');
        }
        const relatedData = await relatedResponse.json();
        setRelatedPosts(
          (relatedData.data || []).filter((p: BlogPost) => p._id !== postData.data._id)
        );
      } else {
        setRelatedPosts([]);
      }

      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch post");
      setLoading(false);
    }
  };

  fetchData();
}, [id]);


  const handleLike = async () => {
    if (!post || hasLiked) return;

    try {
      setIsAnimating(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/like/${post._id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update like');
      }

      const responseData = await response.json();

      setPost(prevPost => {
        if (!prevPost) return null;
        return {
          ...prevPost,
          likes: responseData.likes
        };
      });

      setHasLiked(true);
    } catch (error) {
      console.error("Failed to update like count:", error);
    } finally {
      setTimeout(() => setIsAnimating(false), 1000);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="aspect-video w-full rounded-lg" />
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
          <SidebarSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-destructive bg-destructive/10">
            <CardHeader>
              <CardTitle className="text-destructive text-2xl">
                Error Loading Post
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button asChild>
                <Link href="/blog">Back to Blog</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Post Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p>The requested post could not be found.</p>
          </CardContent>
          <CardFooter>
            <Button asChild>
              <Link href="/blog">Back to Blog</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const metaData = parseMetaData(post.metaData);
  const mainImage = post.blogItems?.find(item => item.image?.url)?.image;
  const metaTitle = metaData.title || post.blogTitle;
  const metaDescription = metaData.description || "";
  const keywords = metaData.keywords?.join(', ') || '';

  return (
    <>
      <Head>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <meta name="keywords" content={keywords} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        {mainImage?.url && <meta property="og:image" content={mainImage.url} />}
        <meta property="og:type" content="article" />
        <meta property="article:published_time" content={post.createdAt} />
        <meta property="article:modified_time" content={post.updatedAt} />
        <meta property="article:author" content={post.author} />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <article className="lg:col-span-3">
            <header className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight mb-2">{post.blogTitle}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {post.author}
                </span>
                <span className="flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {format(new Date(post.createdAt), 'MMMM d, yyyy')}
                </span>
                <span className="flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  {post.views} views
                </span>
                {post.category && (
                  <span className="flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    {post.category.categoryName}
                  </span>
                )}
              </div>
            </header>

            {post.blogItems?.map((item, index) => (
              <div key={index} className="mb-8">
                <h2 className="text-2xl font-semibold mb-4">{item.heading}</h2>

                {item.image?.url && (
                  <div className="mb-4">
                    <img
                      src={item.image.url}
                      alt={item.image.altTag || item.heading}
                      width={item.image.width || "100%"}
                      height={item.image.height || "auto"}
                      className="rounded-lg object-cover"
                      style={{
                        width: item.image.width || "100%",
                        height: item.image.height || "auto"
                      }}
                    />
                    {item.image.altTag && (
                      <p className="text-sm text-muted-foreground mt-2 text-center">
                        {item.image.altTag}
                      </p>
                    )}
                  </div>
                )}

                {item.content && (
                  <div
                    className="prose dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: cleanContent(item.content) }}
                  />
                )}
              </div>
            ))}

            {/* Add this after your blog items but before the like button section */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-8 pt-6 border-t border-muted">
                <h3 className="text-lg font-semibold mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tagString, index) => {
                    try {
                      // Parse the inner array string
                      const tagsArray = JSON.parse(tagString);
                      return tagsArray.map((tag: string, innerIndex: number) => (
                        <Link
                          key={`${index}-${innerIndex}`}
                          href={`/blog/tags/${encodeURIComponent(tag)}`}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors"
                        >
                          {tag}
                        </Link>
                      ));
                    } catch (e) {
                      // If parsing fails, just display the string as is
                      return (
                        <Link
                          key={index}
                          href={`/blog/tags/${encodeURIComponent(tagString)}`}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors"
                        >
                          {tagString}
                        </Link>
                      );
                    }
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-muted pt-6">
              <div className="flex items-center gap-4">
                <Button
                  variant={hasLiked ? "default" : "outline"}
                  onClick={handleLike}
                  className={`flex items-center gap-2 transition-all duration-300 ${isAnimating ? 'transform scale-110' : ''
                    }`}
                  disabled={hasLiked}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 transition-all duration-300 ${hasLiked ? 'text-red-500 fill-current' : 'text-current'
                      } ${isAnimating ? 'animate-ping' : ''}`}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={hasLiked ? 0 : 2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span className={hasLiked ? 'font-semibold' : ''}>
                    {post.likes} {post.likes === 1 ? 'Like' : 'Likes'}
                  </span>
                  {hasLiked && (
                    <span className="ml-1 text-sm text-muted-foreground">✓</span>
                  )}
                </Button>
              </div>

              <Button asChild variant="ghost">
                <Link href="/blog">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Blog
                </Link>
              </Button>
            </div>

            {relatedPosts.length > 0 && (
              <div className="mt-12 pt-8 border-t border-muted">
                <h3 className="text-2xl font-bold mb-6">Related Posts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {relatedPosts.map((relatedPost) => {
                    const firstItemWithImage = relatedPost.blogItems?.find(
                      (item) => item.image?.url
                    );
                    return (
                      <Card key={relatedPost._id} className="h-full">
                        <Link href={`/blog/${relatedPost.urlEndpoint}`}>
                          <CardHeader className="p-0">
                            {firstItemWithImage?.image?.url && (
                              <img
                                src={firstItemWithImage.image.url}
                                alt={firstItemWithImage.image.altTag || relatedPost.blogTitle}
                                className="w-full h-48 object-cover rounded-t-lg"
                              />
                            )}
                            <div className="p-6">
                              <CardTitle className="text-xl">
                                {relatedPost.blogTitle}
                              </CardTitle>
                              <div className="flex items-center mt-2 text-sm text-muted-foreground">
                                <span>
                                  {format(new Date(relatedPost.createdAt), "MMM d, yyyy")}
                                </span>
                              </div>
                            </div>
                          </CardHeader>
                        </Link>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </article>

          <BlogSidebar
            recentPosts={recentPosts.map(post => {
              const firstItemWithImage = post.blogItems?.find(item => item.image?.url);
              return {
                _id: post._id,
                blogTitle: post.blogTitle,
                urlEndpoint: post.urlEndpoint,
                metaData: post.metaData,
                author: post.author,
                views: post.views,
                likes: post.likes,
                likedBy: post.likedBy || [],
                blogItems: post.blogItems || [],
                createdAt: post.createdAt,
                updatedAt: post.updatedAt,
                ...(post.category ? {
                  category: {
                    _id: post.category._id,
                    name: post.category.categoryName
                  }
                } : {}),
                ...(firstItemWithImage?.image ? {
                  image: {
                    url: firstItemWithImage.image.url,
                    ...(firstItemWithImage.image.height && { height: firstItemWithImage.image.height }),
                    ...(firstItemWithImage.image.width && { width: firstItemWithImage.image.width }),
                    altTag: firstItemWithImage.image.altTag || ''
                  }
                } : {})
              };
            })}
          />
        </div>
      </div>
    </>
  );
}