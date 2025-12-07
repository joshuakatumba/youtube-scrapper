export interface YouTubeVideo {
    id: string;
    title: string;
    thumbnail: string;
    publishedAt: string;
    channelTitle: string;
}

export interface YouTubeChannel {
    id: string;
    title: string;
    uploadsPlaylistId: string;
}

export interface TranscriptPart {
    text: string;
    start: number;
    duration: number;
}
