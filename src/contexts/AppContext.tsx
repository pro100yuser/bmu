import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Progress, Theme } from "@/types";

interface AppContextType {
  progress: Progress;
  setProgress: (p: Progress | ((prev: Progress) => Progress)) => void;
  theme: Theme;
  toggleTheme: () => void;
  resetProgress: () => void;
  resetTopic: (topicId: string) => void;
  resetQuiz: (topicId: string) => void;
  resetExercises: (topicId: string) => void;
  getGrade: (score: number, total: number) => { letter: string; points: number };
}

const defaultProgress: Progress = {
  completedTopics: [],
  exerciseScores: {},
  quizScores: {},
  mockScores: {},
};

function loadProgress(): Progress {
  try {
    const stored = localStorage.getItem("qmii-progress");
    if (stored) return JSON.parse(stored);
  } catch {}
  return defaultProgress;
}

function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem("qmii-theme");
    if (stored === "dark" || stored === "light") return stored;
  } catch {}
  return "light";
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [progress, setProgressState] = useState<Progress>(loadProgress);
  const [theme, setTheme] = useState<Theme>(loadTheme);

  useEffect(() => {
    localStorage.setItem("qmii-progress", JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem("qmii-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  const setProgress = (p: Progress | ((prev: Progress) => Progress)) => {
    setProgressState(p);
  };

  const resetProgress = () => {
    if (confirm("Are you sure you want to reset ALL progress? This cannot be undone.")) {
      setProgressState(defaultProgress);
    }
  };

  const resetTopic = (topicId: string) => {
    if (confirm(`Are you sure you want to reset progress for this topic?`)) {
      setProgressState((prev) => ({
        ...prev,
        completedTopics: prev.completedTopics.filter((t) => t !== topicId),
        exerciseScores: Object.fromEntries(
          Object.entries(prev.exerciseScores).filter(([k]) => !k.startsWith(topicId))
        ),
        quizScores: Object.fromEntries(
          Object.entries(prev.quizScores).filter(([k]) => !k.startsWith(topicId))
        ),
        mockScores: Object.fromEntries(
          Object.entries(prev.mockScores).filter(([k]) => !k.startsWith(topicId))
        ),
      }));
    }
  };

  const resetQuiz = (topicId: string) => {
    if (confirm("Are you sure you want to reset quiz progress for this topic?")) {
      setProgressState((prev) => ({
        ...prev,
        quizScores: Object.fromEntries(
          Object.entries(prev.quizScores).filter(([k]) => !k.startsWith(topicId))
        ),
      }));
    }
  };

  const resetExercises = (topicId: string) => {
    if (confirm("Are you sure you want to reset exercise progress for this topic?")) {
      setProgressState((prev) => ({
        ...prev,
        exerciseScores: Object.fromEntries(
          Object.entries(prev.exerciseScores).filter(([k]) => !k.startsWith(topicId))
        ),
      }));
    }
  };

  const getGrade = (score: number, total: number) => {
    const pct = total > 0 ? (score / total) * 100 : 0;
    let letter = "F";
    if (pct > 80) letter = "A+";
    else if (pct > 70) letter = "A";
    else if (pct > 60) letter = "B";
    else if (pct > 50) letter = "C";
    else if (pct >= 40) letter = "D";
    const points = pct;
    return { letter, points: Math.round(points) };
  };

  return (
    <AppContext.Provider
      value={{
        progress,
        setProgress,
        theme,
        toggleTheme,
        resetProgress,
        resetTopic,
        resetQuiz,
        resetExercises,
        getGrade,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
