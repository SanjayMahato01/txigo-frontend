"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export interface BlogPost {
  _id: string;
  blogTitle: string;
  urlEndpoint: string;
  metaData: string;
  author: string;
  views: number;
  likes: number;
  likedBy?: string[];
  blogItems?: {
    heading: string;
    content?: string;
    image?: {
      url?: string;
      height?: string;
      width?: string;
      altTag?: string;
    };
  }[];
  createdAt: string;
  updatedAt: string;
  visiblity?: boolean;
  category?: {
    _id: string;
    name: string;
  };
}

interface SidebarProps {
  recentPosts: BlogPost[];
}

const BlogSidebar = ({ recentPosts }: SidebarProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/blog/category/${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <aside className="space-y-6">
      {/* Search Section */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-gray-800 border-b border-cyan-500 pb-1">
          Search for Travel Content
        </h3>
        <form onSubmit={handleSearch} className="flex gap-0 border border-gray-300 rounded overflow-hidden">
          <Input
            placeholder="Search …"
            className="rounded-none border-none focus:ring-0 focus:outline-none text-sm flex-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            type="submit"
            disabled={!searchQuery.trim()}
            className="bg-yellow-400 hover:bg-yellow-500 text-white px-4 text-sm font-semibold"
          >
            Search
          </button>
        </form>
      </div>

      {/* Recent Posts */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-gray-800 border-b border-cyan-500 pb-1">
          Recent Posts
        </h3>
        <ul className="space-y-3">
          {recentPosts.map((post) => (
            <li key={post._id} className="pb-2 last:pb-0">
              <Link
                href={`/blog/${post.urlEndpoint}`}
                className="text-sm font-medium hover:text-primary transition-colors line-clamp-2 flex items-start gap-2"
              >
                <span className="text-primary rounded-full p-1 flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  </svg>
                </span>
                {post.blogTitle}
              </Link>
              <p className="text-xs text-muted-foreground mt-1 ml-6">
                {format(new Date(post.createdAt), "MMM d")} • {post.views} views
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* About Section */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-gray-800 border-b border-cyan-500 pb-1">
          About Txigo Car Rentals
        </h3>
        <p className="text-[15px] text-gray-700 leading-relaxed text-justify">
         Txigo is India's premier chauffeur driven car rental service. Since our inception in 2006, we have constantly strived to offer reliable, safe and affordable cabs. Our presence in over 2000 cities across the country uniquely positions us as India's largest geographical network of cab services. Our services include Outstation Oneway drops, Outstation Roundtrips, Hourly Local Rentals and Airport Transfers.
        </p>
      </div>
    </aside>
  );
};

export const SidebarSkeleton = () => (
  <div className="space-y-6">
    <div className="h-40 w-full bg-gray-100 rounded" />
    <div className="h-64 w-full bg-gray-100 rounded" />
    <div className="h-40 w-full bg-gray-100 rounded" />
  </div>
);

export default BlogSidebar;