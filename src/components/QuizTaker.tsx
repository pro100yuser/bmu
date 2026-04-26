import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/contexts/AppContext";
import { cn, getDifficultyColor, getDifficultyLabel, getGradeColor } from "@/lib/utils";
import { CheckCircle, XCircle, ChevronRight, ChevronLeft, RotateCcw } from "lucide-react";
import type { QuizQuestion } from "@/types";

export default function QuizTaker({ questions, topicId }: { questions: QuizQuestion[]; topicId: string }) {
  const { progress, setProgress, getGrade } = useApp();
  const existing = progress.quizScores[topicId];
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [showResults, setShowResults] = useState(!!existing);
  const [submitted, setSubmitted] = useState<Set<string>>(new Set());

  const q = questions[current];
  const answered = Object.keys(answers).length;

  const handleAnswer = (val: string | number) => {
    setAnswers((prev) => ({ ...prev, [q.id]: val }));
  };

  const handleSubmit = () => {
    if (answers[q.id] === undefined) return;
    setSubmitted((prev) => new Set(prev).add(q.id));
  };

  const finishQuiz = () => {
    let correct = 0;
    questions.forEach((ques) => {
      const ans = answers[ques.id];
      if (ques.type === "multiple-choice") {
        if (ans === ques.answer) correct++;
      } else {
        const num = parseFloat(ans as string);
        const tolerance = ques.tolerance ?? 0.01;
        if (Math.abs(num - (ques.answer as number)) <= tolerance) correct++;
      }
    });
    setProgress((prev) => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [topicId]: { correct, total: questions.length, score: Math.round((correct / questions.length) * 100) },
      },
    }));
    setShowResults(true);
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(new Set());
    setShowResults(false);
    setCurrent(0);
  };

  if (showResults) {
    const score = progress.quizScores[topicId];
    if (!score) return null;
    const grade = getGrade(score.correct, score.total);
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-bold mb-4">Quiz Results</h3>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{score.correct}/{score.total}</div>
              <div className="text-sm text-muted-foreground">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{Math.round((score.correct / score.total) * 100)}%</div>
              <div className="text-sm text-muted-foreground">Percentage</div>
            </div>
            <div className="text-center">
              <div className={cn("text-3xl font-bold", getGradeColor(grade.letter))}>{grade.letter}</div>
              <div className="text-sm text-muted-foreground">Grade ({grade.points} pts)</div>
            </div>
          </div>
          <Button onClick={reset}><RotateCcw className="h-4 w-4 mr-1" /> Retake Quiz</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Question {current + 1} of {questions.length} · {answered} answered
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))} disabled={current === questions.length - 1}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={getDifficultyColor(q.difficulty)}>{getDifficultyLabel(q.difficulty)}</Badge>
            {submitted.has(q.id) && (
              (q.type === "multiple-choice" ? answers[q.id] === q.answer : Math.abs(parseFloat(answers[q.id] as string) - (q.answer as number)) <= (q.tolerance ?? 0.01))
                ? <CheckCircle className="h-5 w-5 text-green-500" />
                : <XCircle className="h-5 w-5 text-red-500" />
            )}
          </div>
          <div className="text-sm mb-3">{q.question}</div>
          {!submitted.has(q.id) ? (
            <div className="space-y-2">
              {q.type === "multiple-choice" ? (
                <div className="space-y-1">
                  {q.options?.map((opt) => (
                    <Button
                      key={opt}
                      variant={answers[q.id] === opt ? "default" : "outline"}
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => handleAnswer(opt)}
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
              ) : (
                <Input
                  type="number"
                  placeholder="Enter your answer"
                  value={answers[q.id] ?? ""}
                  onChange={(e) => handleAnswer(e.target.value)}
                  className="max-w-xs"
                />
              )}
              <Button size="sm" onClick={handleSubmit} disabled={answers[q.id] === undefined}>
                Submit Answer
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className={cn("font-semibold", (q.type === "multiple-choice" ? answers[q.id] === q.answer : Math.abs(parseFloat(answers[q.id] as string) - (q.answer as number)) <= (q.tolerance ?? 0.01)) ? "text-green-600" : "text-red-600")}>
                {(q.type === "multiple-choice" ? answers[q.id] === q.answer : Math.abs(parseFloat(answers[q.id] as string) - (q.answer as number)) <= (q.tolerance ?? 0.01)) ? "Correct!" : `Incorrect. Answer: ${q.answer}`}
              </div>
              <div className="text-sm text-muted-foreground">{q.explanation}</div>
              <div className="space-y-1 mt-2">
                {q.steps.map((step, i) => (
                  <div key={i} className="bg-muted p-2 rounded text-sm">
                    <div className="font-semibold">{step.title}</div>
                    <div>{step.explanation}</div>
                    {step.calculation && <div className="font-mono mt-1">{step.calculation}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {current === questions.length - 1 && (
        <div className="flex justify-end">
          <Button onClick={finishQuiz} disabled={Object.keys(answers).length < questions.length}>
            Finish Quiz
          </Button>
        </div>
      )}
    </div>
  );
}
