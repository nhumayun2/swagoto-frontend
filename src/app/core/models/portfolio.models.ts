export interface MetricItem {
  value: string;
  label: string;
  accentColor: string;
}

export interface SiteProfile {
  fullName: string;
  roleHeadline: string;
  tagline: string;
  location: string;
  availabilityText: string;
  showreelTitle: string;
  showreelYearRange: string;
  showreelRuntime: string;
  showreelYoutubeId: string;
  showreelThumbnailUrl: string;
  bioHeading: string;
  bioParagraph1: string;
  bioParagraph2: string;
  cvUrl: string;
  email: string;
  phone: string;
  youtubeUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  discordUrl: string;
  marqueeItems: string[];
  metrics: MetricItem[];
  bookingHeading: string;
  bookingSubtext: string;
  updatedAtUtc: string;
}

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  isFeatured: boolean;
  isFlagship: boolean;
  showInHero: boolean;
  sortOrder: number;
  typeLabel: string;
  releaseDateLabel: string;
  location: string;
  lensMeta: string;
  accentHex: string;
  accentRgb: string;
  atmosphereType: string;
  themeKey: string;
  summary: string;
  description: string;
  tools: string[];
  images: string[];
  youtubeId?: string | null;
  externalLink?: string | null;
  externalLabel?: string | null;
  isPublished: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface ProjectUpsertRequest {
  title: string;
  slug: string;
  category: string;
  isFeatured: boolean;
  isFlagship: boolean;
  showInHero: boolean;
  sortOrder: number;
  typeLabel: string;
  releaseDateLabel: string;
  location: string;
  lensMeta: string;
  accentHex: string;
  accentRgb: string;
  atmosphereType: string;
  themeKey: string;
  summary: string;
  description: string;
  tools: string[];
  images: string[];
  youtubeId?: string | null;
  externalLink?: string | null;
  externalLabel?: string | null;
  isPublished: boolean;
}

export interface StoryboardAct {
  id: number;
  sortOrder: number;
  actNumber: string;
  shortLabel: string;
  badgeText: string;
  title: string;
  description: string;
  tools: string[];
  illustrationKey: string;
}

export interface CraftItem {
  id: number;
  sortOrder: number;
  title: string;
  toolsText: string;
  previewImageUrl: string;
  previewCaption: string;
  themeKey: string;
}

export interface PublicPortfolio {
  profile: SiteProfile;
  projects: ProjectItem[];
  storyboardActs: StoryboardAct[];
  craftItems: CraftItem[];
}

export interface ContactCreateRequest {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  projectType: string;
  message: string;
  isRead: boolean;
  createdAtUtc: string;
}

export interface AdminUser {
  id: number;
  username: string;
  displayName: string;
  email: string;
  updatedAtUtc: string;
}

export interface LoginResponse {
  token: string;
  expiresAtUtc: string;
  user: AdminUser;
}

export interface DashboardSummary {
  totalProjects: number;
  publishedProjects: number;
  featuredProjects: number;
  totalMessages: number;
  unreadMessages: number;
  storyboardActsCount: number;
  craftItemsCount: number;
  recentMessages: ContactMessage[];
}
