export type BlogItem = {
  id: string;
  title: string;
  excerpt: string;
  cover: string;
  author: string;
  date: string;
  content: string;
};

export type InstaItem = {
  id: string;
  type: "single" | "carousel" | "video";
  media: string[];
  caption: string;
  permalink: string;
  timestamp: string;
};
