export type Blog = {
  id: string;
  title: string;
  excerpt: string;
  cover: string;
  author: string;
  date: string; // ISO
  tags: string[];
  content?: string;
  sections?: { heading: string; content: string }[];
};

export const BLOG_TAGS = ["Air", "Water", "Waste", "Policy", "Awareness"] as const;

export const blogs: Blog[] = [
  // From user JSON
  {
    id: "1",
    title: "Clean Earth, Bright Future",
    excerpt:
      "Pollution is no longer just an environmental issue; it’s a global crisis affecting health, economy, and biodiversity...",
    cover: "https://images.unsplash.com/photo-1508780709619-79562169bc64",
    author: "Admin",
    date: "2025-09-26",
    tags: ["Awareness"],
    sections: [
      {
        heading: "Global Crisis",
        content:
          "Pollution is no longer just an environmental issue; it’s a global crisis affecting health, economy, and biodiversity. From air and water to soil contamination, human activities have left lasting scars on our planet.",
      },
      {
        heading: "Role of Awareness",
        content:
          "Awareness campaigns play a crucial role in tackling this problem. Through social media, community workshops, and school programs, people can learn the consequences of pollution and adopt eco-friendly habits.",
      },
      {
        heading: "Action Steps",
        content:
          "Simple actions like reducing single-use plastics, proper waste disposal, and planting trees can make a huge difference. Campaigns also inspire collective action, encouraging industries and governments to adopt sustainable policies.",
      },
      {
        heading: "Conclusion",
        content:
          "By raising awareness, we empower individuals to take responsibility for their environment. A cleaner planet is not a distant dream—it starts with conscious choices today.",
      },
    ],
  },
  {
    id: "2",
    title: "Every Action Counts Against Pollution",
    excerpt:
      "Pollution has reached alarming levels, threatening human health, wildlife, and natural resources...",
    cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    author: "Admin",
    date: "2025-09-26",
    tags: ["Awareness"],
    content:
      "Pollution has reached alarming levels, threatening human health, wildlife, and natural resources. Every small step—from conserving water and energy to supporting green policies—adds up to significant impact.",
  },
  {
    id: "3",
    title: "Raise Your Voice, Reduce Pollution",
    excerpt:
      "The effects of pollution are visible everywhere: smog-filled skies, polluted rivers, and overflowing landfills...",
    cover: "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66",
    author: "Admin",
    date: "2025-09-26",
    tags: ["Awareness"],
    content:
      "The effects of pollution are visible everywhere: smog-filled skies, polluted rivers, and overflowing landfills. Speaking up and taking action locally can influence systemic change.",
  },
  // Existing seed content
  {
    id: "clean-air-cities",
    title: "Clean Air Cities: How Urban Planning Reduces Pollution",
    excerpt:
      "Discover strategies cities are using worldwide to cut emissions and improve public health.",
    cover:
      "https://images.unsplash.com/photo-1465447142348-e9952c393450?q=80&w=1600&auto=format&fit=crop",
    author: "Team Pollution Awareness",
    date: "2024-08-18",
    tags: ["Air", "Policy"],
    content: "Urban planning plays a crucial role in shaping air quality...",
  },
  {
    id: "plastic-free-living",
    title: "Plastic-Free Living: Practical Tips to Reduce Waste",
    excerpt:
      "Simple changes at home that drastically cut plastic use without compromise.",
    cover:
      "https://images.unsplash.com/photo-1508163227590-3f0fe797e88e?q=80&w=1600&auto=format&fit=crop",
    author: "Team Pollution Awareness",
    date: "2024-09-02",
    tags: ["Waste", "Awareness"],
    content:
      "Plastic pollution is one of the most pressing environmental issues...",
  },
  {
    id: "river-restoration",
    title: "River Restoration: Communities Bringing Waterways Back to Life",
    excerpt: "Grassroots initiatives are revitalizing rivers and biodiversity.",
    cover:
      "https://images.unsplash.com/photo-1476231682828-37e571bc172f?q=80&w=1600&auto=format&fit=crop",
    author: "Team Pollution Awareness",
    date: "2024-07-11",
    tags: ["Water", "Awareness"],
    content: "Rivers are the arteries of our ecosystems...",
  },
  {
    id: "policy-wins-2024",
    title: "Policy Wins 2024: Key Legislation Fighting Pollution",
    excerpt: "A roundup of impactful policies and how they affect you.",
    cover:
      "https://images.unsplash.com/photo-1544194215-541c2d3561a4?q=80&w=1600&auto=format&fit=crop",
    author: "Team Pollution Awareness",
    date: "2024-10-05",
    tags: ["Policy"],
    content: "Across the globe, lawmakers are focusing on pollution reduction...",
  },
];
