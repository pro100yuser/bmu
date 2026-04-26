import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/contexts/AppContext";
import { cn, getDifficultyColor, getDifficultyLabel } from "@/lib/utils";
import { CheckCircle, XCircle, Lightbulb } from "lucide-react";
import type { Exercise } from "@/types";

export default function ExercisePlayer({ exercise, topicId }: { exercise: Exercise; topicId: string }) {
  const { progress, setProgress } = useApp();
  const record = progress.exerciseScores[`${topicId}-${exercise.id}`];
  const [selected, setSelected] = useState<string | number | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [submitted, setSubmitted] = useState(!!record);
  const [isCorrect, setIsCorrect] = useState(record?.correct === 1);

  const handleSubmit = () => {
    if (selected === null) return;
    let correct = false;
    if (exercise.type === "multiple-choice") {
      correct = selected === exercise.answer;
    } else {
      const num = parseFloat(selected as string);
      const tolerance = exercise.tolerance ?? 0.01;
      correct = Math.abs(num - (exercise.answer as number)) <= tolerance;
    }
    setIsCorrect(correct);
    setSubmitted(true);
    setProgress((prev) => {
      const key = `${topicId}-${exercise.id}`;
      const existing = prev.exerciseScores[key] || { correct: 0, total: 0 };
      return {
        ...prev,
        exerciseScores: {
          ...prev.exerciseScores,
          [key]: { correct: existing.correct + (correct ? 1 : 0), total: existing.total + 1 },
        },
      };
    });
  };

  return (
    <Card className={cn(submitted && (isCorrect ? "border-green-300" : "border-red-300"))}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge className={getDifficultyColor(exercise.difficulty)}>{getDifficultyLabel(exercise.difficulty)}</Badge>
          {submitted && (
            isCorrect ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-red-500" />
          )}
        </div>
        <div className="text-sm mb-3">{exercise.question}</div>
        {!submitted && (
          <div className="space-y-2">
            {exercise.type === "multiple-choice" ? (
              <div className="space-y-1">
                {exercise.options?.map((opt) => (
                  <Button
                    key={opt}
                    variant={selected === opt ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setSelected(opt)}
                  >
                    {opt}
                  </Button>
                ))}
              </div>
            ) : (
              <Input
                type="number"
                placeholder="Enter your answer"
                value={selected ?? ""}
                onChange={(e) => setSelected(e.target.value)}
                className="max-w-xs"
              />
            )}
            <Button size="sm" onClick={handleSubmit} disabled={selected === null}>
              Submit
            </Button>
          </div>
        )}
        {submitted && (
          <div className="space-y-2">
            <div className={cn("font-semibold", isCorrect ? "text-green-600" : "text-red-600")}>
              {isCorrect ? "Correct!" : `Incorrect. Answer: ${exercise.answer}`}
            </div>
            <Button size="sm" variant="ghost" onClick={() => setShowSolution(!showSolution)}>
              <Lightbulb className="h-4 w-4 mr-1" /> {showSolution ? "Hide" : "Show"} Solution
            </Button>
            {showSolution && (
              <div className="space-y-2 mt-2">
                {exercise.steps.map((step, i) => (
                  <div key={i} className="bg-muted p-2 rounded text-sm">
                    <div className="font-semibold">{step.title}</div>
                    <div>{step.explanation}</div>
                    {step.calculation && <div className="font-mono mt-1">{step.calculation}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
