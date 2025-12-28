"use client"

import { useState, useEffect } from "react";
import { use } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import BlogSidebar from "@/components/blog/blogSidebar";

interface BlogPost {
  _id: string;
  blogTitle: string;
  urlEndpoint: string;
  metaData: string;
  author: string;
  views: number;
  likes: number;
  blogItems?: {
    heading: string;
    image?: {
      url?: string;
      altTag?: string;
    };
  }[];
  createdAt: string;
  category?: {
    categoryName: string;
  };
}

export default function BlogSearchPage({ params }: { params: Promise<{ search: string }> }) {
  const { search } = use(params);
  const searchTerm = decodeURIComponent(search);
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/blogs`
        );

        if (!response.ok) throw new Error('Failed to fetch posts');

        const data = await response.json();
        setAllPosts(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  useEffect(() => {
    if (searchTerm && allPosts.length > 0) {
      const filtered = allPosts.filter(post =>
        post.blogTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (post.category?.categoryName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredPosts(filtered);
    } else {
      setFilteredPosts(allPosts);
    }
  }, [searchTerm, allPosts]);

  const getFirstImage = (post: BlogPost) => {
    return post.blogItems?.find(item => item.image?.url)?.image;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <main className="lg:col-span-3">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight mb-4">
              {searchTerm ? `Search Results for "${searchTerm}"` : "All Blog Posts"}
            </h1>
            <p className="text-muted-foreground">
              {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} found
            </p>
          </div>

          <div className="space-y-6">
            {filteredPosts.map((post) => {
              const firstImage = getFirstImage(post);

              return (
                <Card key={post._id} className="hover:shadow-lg transition-all duration-300">
                  <div className="flex flex-col md:flex-row">
                    {firstImage?.url && (
                      <div className="relative aspect-video md:aspect-square md:w-1/3 overflow-hidden rounded-t-lg md:rounded-l-lg md:rounded-tr-none">
                        <Image
                          src={firstImage.url}
                          alt={firstImage.altTag || post.blogTitle}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      </div>
                    )}
                    <div className="p-6 flex-1">
                      <CardHeader className="p-0">
                        <CardTitle className="text-xl">
                          <Link href={`/blog/${post.urlEndpoint || post._id}`} className="hover:text-primary transition-colors">
                            {post.blogTitle}
                          </Link>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0 mt-4">
                        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-4">
                          {post.category && (
                            <span className="flex items-center gap-1 bg-secondary px-2 py-1 rounded-full">
                              {post.category.categoryName}
                            </span>
                          )}
                          <span>{post.author}</span>
                          <span>
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                          <span>{post.likes} Likes</span>
                        </div>
                      </CardContent>
                      <CardFooter className="p-0 mt-6">
                        <Button asChild variant="outline">
                          <Link href={`/blog/${post.urlEndpoint || post._id}`}>
                            Read More
                          </Link>
                        </Button>
                      </CardFooter>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {filteredPosts.length === 0 && !loading && (
            <Card className="text-center py-12">
              <CardHeader>
                <CardTitle>No posts found</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  {searchTerm
                    ? `No posts match your search for "${searchTerm}"`
                    : "No blog posts available"}
                </p>
                <Button asChild className="mt-4">
                  <Link href="/blog">Back to Blog</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </main>

        <div className="lg:col-span-1">
          <BlogSidebar
            recentPosts={allPosts.slice(0, 5).map((post) => ({
              _id: post._id,
              blogTitle: post.blogTitle,
              urlEndpoint: post.urlEndpoint,
              metaData: post.metaData,
              author: post.author,
              views: post.views,
              likes: post.likes,
              blogItems: post.blogItems,
              createdAt: post.createdAt,
              updatedAt: post.createdAt, // Using createdAt if updatedAt doesn't exist
              category: post.category
                ? {
                  _id: post._id, // Using post._id if category._id doesn't exist
                  name: post.category.categoryName,
                }
                : undefined,
            }))}
          />
        </div>
      </div>
    </div>
  );
}