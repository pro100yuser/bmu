import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDifficultyColor(difficulty: string) {
  switch (difficulty) {
    case "easy": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "hard": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    case "extra-hard": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    default: return "bg-gray-100 text-gray-800";
  }
}

export function getDifficultyLabel(difficulty: string) {
  switch (difficulty) {
    case "easy": return "Easy";
    case "medium": return "Medium";
    case "hard": return "Hard";
    case "extra-hard": return "Extra Hard";
    default: return difficulty;
  }
}

export function getGradeLetter(pct: number) {
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}

export function getGradeColor(letter: string) {
  switch (letter) {
    case "A+": return "text-purple-600 dark:text-purple-400";
    case "A": return "text-blue-600 dark:text-blue-400";
    case "B": return "text-green-600 dark:text-green-400";
    case "C": return "text-yellow-600 dark:text-yellow-400";
    case "D": return "text-orange-600 dark:text-orange-400";
    case "F": return "text-red-600 dark:text-red-400";
    default: return "text-gray-600";
  }
}
