"use client"

import Link from "next/link";
import { useState, useRef, useEffect, use } from "react";

interface Video {
    url: string;
}

interface WebStory {
    _id: string;
    categoryName: string;
    videos: Video[];
}

const SingleStoryPage = ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = use(params);
    const [story, setStory] = useState<WebStory | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isMuted, setIsMuted] = useState(true);
    const [progress, setProgress] = useState(0);
    const [showShareOptions, setShowShareOptions] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchStory = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/web-stories/${id}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to fetch story");
                }

                setStory(data.data);
                setLoading(false);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Unknown error occurred");
                setLoading(false);
                console.error("Error fetching story:", err);
            }
        };

        fetchStory();
    }, [id]);

    useEffect(() => {
        if (!videoRef.current || !story) return;

        const video = videoRef.current;

        const updateProgress = () => {
            if (video.duration) {
                setProgress((video.currentTime / video.duration) * 100);
            }
        };

        const handleVideoEnd = () => {
            if (currentVideoIndex < story.videos.length - 1) {
                setCurrentVideoIndex(prev => prev + 1);
                setProgress(0);
            } else {
                // Loop back to first video
                setCurrentVideoIndex(0);
                setProgress(0);
            }
        };

        video.addEventListener('timeupdate', updateProgress);
        video.addEventListener('ended', handleVideoEnd);

        if (isPlaying) {
            video.play().catch(error => console.log("Auto-play prevented:", error));
        } else {
            video.pause();
        }

        return () => {
            video.removeEventListener('timeupdate', updateProgress);
            video.removeEventListener('ended', handleVideoEnd);
        };
    }, [currentVideoIndex, isPlaying, story]);

    const handleNext = () => {
        if (!story) return;

        if (currentVideoIndex < story.videos.length - 1) {
            setCurrentVideoIndex(prev => prev + 1);
            setProgress(0);
            setIsPlaying(true);
        } else {
            setCurrentVideoIndex(0);
            setProgress(0);
            setIsPlaying(true);
        }
    };

    const handlePrev = () => {
        if (currentVideoIndex > 0) {
            setCurrentVideoIndex(prev => prev - 1);
            setProgress(0);
            setIsPlaying(true);
        }
    };

    const togglePlayPause = () => {
        setIsPlaying(prev => !prev);
    };

    const toggleMute = () => {
        setIsMuted(prev => !prev);
    };

    const toggleShareOptions = () => {
        setShowShareOptions(prev => !prev);
    };

    const handleProgressClick = (index: number) => {
        if (videoRef.current && story) {
            const video = videoRef.current;
            const duration = video.duration;
            const segmentDuration = duration / story.videos.length;
            const seekTime = index * segmentDuration + (segmentDuration / 2);
            video.currentTime = seekTime;
            setCurrentVideoIndex(index);
        }
    };

    
    const shareToPlatform = (platform: string) => {
  const currentUrl = window.location.href;

  switch (platform) {
    case 'whatsapp':
      window.open(`https://wa.me/?text=${encodeURIComponent(currentUrl)}`, '_blank');
      break;

    case 'facebook':
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`, '_blank');
      break;

    case 'twitter':
      window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=Check this out!`, '_blank');
      break;

    case 'copy':
      navigator.clipboard.writeText(currentUrl)
        .then(() => {
          alert('Link copied to clipboard!');
        })
        .catch(() => {
          alert('Failed to copy link.');
        });
      break;

    default:
      console.warn('Unsupported platform:', platform);
  }
};

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-black">
                <div className="text-white">Loading story...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-screen bg-black">
                <div className="text-white">Error: {error}</div>
            </div>
        );
    }

    if (!story) {
        return (
            <div className="flex items-center justify-center h-screen bg-black">
                <div className="text-white">Story not found</div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center">
            {/* Blurred background video */}
            {story.videos[currentVideoIndex]?.url && (
                <div className="absolute inset-0 overflow-hidden">
                    <video
                        src={story.videos[currentVideoIndex].url}
                        className="absolute inset-0 w-full h-full object-cover blur-xl opacity-70 scale-110"
                        autoPlay
                        loop
                        muted
                        playsInline
                    />
                </div>
            )}

            {/* Container with phone-like aspect ratio (9:16) */}
            <div
                ref={containerRef}
                className="relative w-full max-w-md h-[90vh] max-h-[calc(100vh-2rem)] rounded-2xl overflow-hidden bg-black bg-opacity-50 backdrop-blur-sm"
                style={{ aspectRatio: '9/16' }}
            >
                {/* Progress bars at the top */}
                <div className="absolute top-4 left-0 right-0 px-4 z-10 flex gap-1">
                    {story.videos.map((_, index) => (
                        <div
                            key={index}
                            className="h-1 bg-gray-600 rounded-full flex-1 relative overflow-hidden cursor-pointer"
                            onClick={() => handleProgressClick(index)}
                        >
                            <div
                                className={`h-full ${index === currentVideoIndex ? 'bg-white' : index < currentVideoIndex ? 'bg-white' : 'bg-gray-400'}`}
                                style={{
                                    width: index === currentVideoIndex ? `${progress}%` :
                                        index < currentVideoIndex ? '100%' : '0%'
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* Video player */}
                <div className="relative w-full h-full flex items-center justify-center">
                    <video
                        ref={videoRef}
                        src={story.videos[currentVideoIndex].url}
                        className="w-full h-full object-contain"
                        muted={isMuted}
                        autoPlay
                        playsInline
                    />
                </div>

                {/* Navigation arrows - only show if there are videos to navigate to */}
                {currentVideoIndex > 0 && (
                    <button
                        onClick={handlePrev}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-30 rounded-full p-3 text-white hover:bg-opacity-50 transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                )}

                {currentVideoIndex < story.videos.length - 1 && (
                    <button
                        onClick={handleNext}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-30 rounded-full p-3 text-white hover:bg-opacity-50 transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                )}

                {/* Top controls (right side) */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-3">
                    <button
                        onClick={toggleMute}
                        className="bg-black bg-opacity-40 rounded-full p-2 text-white backdrop-blur-sm hover:bg-opacity-60 transition-all"
                    >
                        {isMuted ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" clipRule="evenodd" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M12 6a7.975 7.975 0 015.657 2.343m0 0a7.975 7.975 0 010 11.314m-11.314 0a7.975 7.975 0 010-11.314m0 0a7.975 7.975 0 015.657-2.343" />
                            </svg>
                        )}
                    </button>

                    <button
                        onClick={toggleShareOptions}
                        className="bg-black bg-opacity-40 rounded-full p-2 text-white backdrop-blur-sm hover:bg-opacity-60 transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                    </button>
                </div>

                {/* Share Options Modal */}
                {showShareOptions && (
                    <div className="absolute inset-0 z-20 bg-black bg-opacity-70 flex items-center justify-center">
                        <div className="bg-gray-800 rounded-xl p-6 max-w-sm w-full">
                            <h3 className="text-white text-lg font-semibold mb-4">Share this story</h3>
                            <div className="grid grid-cols-4 gap-4">
                                <button
                                    onClick={() => shareToPlatform('whatsapp')}
                                    className="flex flex-col items-center text-white hover:bg-gray-700 p-2 rounded-lg transition-all"
                                >
                                    <div className="bg-green-500 rounded-full p-3 mb-2">
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                        </svg>
                                    </div>
                                    <span className="text-xs">WhatsApp</span>
                                </button>
                                <button
                                    onClick={() => shareToPlatform('facebook')}
                                    className="flex flex-col items-center text-white hover:bg-gray-700 p-2 rounded-lg transition-all"
                                >
                                    <div className="bg-blue-600 rounded-full p-3 mb-2">
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                                        </svg>
                                    </div>
                                    <span className="text-xs">Facebook</span>
                                </button>
                                <button
                                    onClick={() => shareToPlatform('twitter')}
                                    className="flex flex-col items-center text-white hover:bg-gray-700 p-2 rounded-lg transition-all"
                                >
                                    <div className="bg-blue-400 rounded-full p-3 mb-2">
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                                        </svg>
                                    </div>
                                    <span className="text-xs">Twitter</span>
                                </button>
                                <button
                                    onClick={() => shareToPlatform('copy')}
                                    className="flex flex-col items-center text-white hover:bg-gray-700 p-2 rounded-lg transition-all"
                                >
                                    <div className="bg-gray-600 rounded-full p-3 mb-2">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                        </svg>
                                    </div>
                                    <span className="text-xs">Copy Link</span>
                                </button>
                            </div>
                            <button
                                onClick={toggleShareOptions}
                                className="mt-6 w-full py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Bottom controls */}
                <div className="absolute bottom-8 left-0 right-0 flex justify-center z-10">
                    <button
                        onClick={togglePlayPause}
                        className="bg-black bg-opacity-40 rounded-full p-3 text-white backdrop-blur-sm hover:bg-opacity-60 transition-all"
                    >
                        {isPlaying ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* User info at top */}
                <div className="absolute top-16 left-4 z-10 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-500 overflow-hidden">
                        <div className="w-full h-full bg-gradient-to-r from-purple-500 to-pink-500"></div>
                    </div>
                    <span className="text-white font-medium text-sm">{story.categoryName}</span>
                </div>

                {/* Close button */}
                <Link href="/blog/web-stories">
                    <button className="absolute top-4 left-4 z-10 text-white bg-black bg-opacity-40 rounded-full p-1 backdrop-blur-sm hover:bg-opacity-60 transition-all">

                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                </Link>
            </div>
        </div>
    );
};

export default SingleStoryPage;