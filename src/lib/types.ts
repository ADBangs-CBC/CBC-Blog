import type { LucideIcon } from 'lucide-react';
import { Shield, TrendingUp, Building2, BookOpenText, FileText, PackageCheck, Users } from 'lucide-react';

export interface User {
  name: string;
  avatarUrl: string;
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
  author: User;
  category: Category;
  tags: string[];
  imageUrl: string;
  createdAt: string; // ISO date string
  reactions: Record<string, number>;
  commentsCount: number;
}

export interface Comment {
  id: string;
  author: User;
  text: string;
  createdAt: string;
  replies?: Comment[];
  reactions: Record<string, number>;
}
