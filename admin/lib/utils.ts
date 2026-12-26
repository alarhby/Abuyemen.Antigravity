import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
}
export function fixImageUrl(url: string | null | undefined): string {
  if (!url) return "";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl && url.includes("localhost:3001")) {
    return url.replace("http://localhost:3001", apiUrl);
  }
  return url;
}
