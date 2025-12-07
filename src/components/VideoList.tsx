"use strict";
import React from 'react';
import { YouTubeVideo } from '../types';

interface VideoListProps {
    videos: YouTubeVideo[];
    selectedVideos: string[];
    onToggleVideo: (videoId: string) => void;
    onFetchTranscripts: () => void;
    isFetchingTranscripts: boolean;
}

export default function VideoList({
    videos,
    selectedVideos,
    onToggleVideo,
    onFetchTranscripts,
    isFetchingTranscripts
}: VideoListProps) {
    if (videos.length === 0) return null;

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <h2 className="text-xl font-semibold text-gray-800">
                    Found {videos.length} Videos
                </h2>
                <button
                    onClick={onFetchTranscripts}
                    disabled={selectedVideos.length === 0 || isFetchingTranscripts}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isFetchingTranscripts ? 'Fetching...' : `Get Transcripts (${selectedVideos.length})`}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videos.map((video) => (
                    <div
                        key={video.id}
                        onClick={() => onToggleVideo(video.id)}
                        className={`cursor-pointer group relative overflow-hidden rounded-xl border transition-all duration-200 ${selectedVideos.includes(video.id)
                                ? 'border-blue-500 ring-2 ring-blue-500 ring-opacity-50 bg-blue-50'
                                : 'border-gray-200 hover:border-blue-300 bg-white'
                            }`}
                    >
                        <div className="aspect-video relative bg-gray-100">
                            {/* Use reliable standard img tag to avoid Next.js Image config hassle for external domains for now */}
                            <img
                                src={video.thumbnail}
                                alt={video.title}
                                className="object-cover w-full h-full"
                            />
                            {selectedVideos.includes(video.id) && (
                                <div className="absolute top-2 right-2 bg-blue-600 text-white p-1 rounded-full">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            )}
                        </div>
                        <div className="p-3">
                            <h3 className="font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                                {video.title}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">{new Date(video.publishedAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
