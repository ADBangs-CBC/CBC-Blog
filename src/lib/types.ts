import type { LucideIcon } from 'lucide-react';
import { Shield, TrendingUp, Building2, BookOpenText, FileText, PackageCheck, Users } from 'lucide-react';

export type UserRole = 'admin' | 'editor' | 'moderator' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  isEmailVerified?: boolean;
  permissions?: string[];
}

export type Category = 
  | "Cybersecurity Insights" 
  | "Tech Trends" 
  | "Company News" 
  | "How-To Guides" 
  | "Case Studies" 
  | "Product Updates" 
  | "Community Spotlight";

export const CATEGORIES: { name: Category; icon: LucideIcon }[] = [
    { name: "Cybersecurity Insights", icon: Shield },
    { name: "Tech Trends", icon: TrendingUp },
    { name: "Company News", icon: Building2 },
    { name: "How-To Guides", icon: BookOpenText },
    { name: "Case Studies", icon: FileText },
    { name: "Product Updates", icon: PackageCheck },
    { name: "Community Spotlight", icon: Users },
];

export interface Post {
  id: string;
  title: string;
  content: string; // Markdown or HTML
  author: {
      userId?: string;
      name: string;
      avatarUrl: string;
  };
  category: Category;
  tags: string[];
  imageUrl: string;
  createdAt: string; // ISO date string
  reactions: Record<string, number>;
  commentsCount: number;
  flags?: {
      isFlagged: boolean;
      reason?: string;
  };
}

export interface Comment {
  id: string;
  author: {
      userId?: string;
      name: string;
      avatarUrl: string;
  };
  text: string;
  createdAt: string;
  replies?: Comment[];
  reactions: Record<string, number>;
  flags?: {
      isFlagged: boolean;
      reason?: string;
  };
}
