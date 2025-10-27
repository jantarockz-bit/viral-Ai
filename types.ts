export interface TitleWithScore {
  title: string;
  viralityScore?: string;
}

export interface GeneratedContent {
  titles: TitleWithScore[];
  description: string;
  hashtags: string[];
  tags: string[];
  thumbnailImage: string; // Base64 encoded image string
}

export interface SocialContent {
  caption: string;
  hashtags: string[];
}

export interface GroundingSource {
  web: {
    uri: string;
    title: string;
  }
}