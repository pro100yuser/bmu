import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/contexts/AppContext";
import { cn, getGradeColor } from "@/lib/utils";
import { Timer, RotateCcw, Calculator, BookOpen } from "lucide-react";
import type { MockExam } from "@/types";

export default function MockExamLauncher({ mock, topicId }: { mock: MockExam; topicId: string }) {
  const { progress, setProgress, getGrade } = useApp();
  const existing = progress.mockScores[`${topicId}-${mock.id}`];
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(!!existing);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitted, setSubmitted] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState(mock.duration * 60);
  const [showCalc, setShowCalc] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startExam = (customDuration?: number) => {
    const duration = customDuration ?? mock.duration;
    setTimeLeft(duration * 60);
    setStarted(true);
    setFinished(false);
    setCurrent(0);
    setAnswers({});
    setSubmitted(new Set());
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const finishExam = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    let correct = 0;
    mock.questions.forEach((q) => {
      const ans = answers[q.id];
      if (q.type === "multiple-choice") {
        if (ans === q.answer) correct++;
      } else {
        const num = parseFloat(ans as string);
        const tolerance = q.tolerance ?? 0.01;
        if (Math.abs(num - (q.answer as number)) <= tolerance) correct++;
      }
    });
    const score = Math.round((correct / mock.questions.length) * 100);
    setProgress((prev) => ({
      ...prev,
      mockScores: {
        ...prev.mockScores,
        [`${topicId}-${mock.id}`]: { correct, total: mock.questions.length, timeSpent: (mock.duration * 60 - timeLeft), score },
      },
    }));
    setFinished(true);
    setStarted(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  if (finished && existing) {
    const grade = getGrade(existing.score, 100);
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold">{mock.title}</div>
            <Badge variant="outline">{mock.duration} min</Badge>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-xl font-bold">{existing.correct}/{existing.total}</div>
              <div className="text-xs text-muted-foreground">Correct</div>
            </div>
            <div>
              <div className="text-xl font-bold">{existing.score}%</div>
              <div className="text-xs text-muted-foreground">Score</div>
            </div>
            <div>
              <div className={cn("text-xl font-bold", getGradeColor(grade.letter))}>{grade.letter}</div>
              <div className="text-xs text-muted-foreground">Grade ({grade.points} pts)</div>
            </div>
          </div>
          <Button size="sm" className="mt-3" variant="outline" onClick={() => { setFinished(false); setStarted(false); }}>
            <RotateCcw className="h-4 w-4 mr-1" /> Retake
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!started) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold">{mock.title}</div>
            <Badge variant="outline">{mock.questions.length} questions</Badge>
          </div>
          <div className="text-sm text-muted-foreground mb-3">Duration: {mock.duration} minutes</div>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" onClick={() => startExam()}>Start Exam ({mock.duration} min)</Button>
            <Button size="sm" variant="outline" onClick={() => startExam(30)}>Start (30 min)</Button>
            <Button size="sm" variant="outline" onClick={() => startExam(90)}>Start (90 min)</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const q = mock.questions[current];

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 bg-background border rounded-lg p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="h-5 w-5" />
          <span className={cn("font-mono font-bold", timeLeft < 300 && "text-red-500")}>
            {formatTime(timeLeft)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setShowCalc(!showCalc)}>
            <Calculator className="h-4 w-4 mr-1" /> Calc
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowCalc(!showCalc)}>
            <BookOpen className="h-4 w-4 mr-1" /> Formulas
          </Button>
          <Button size="sm" variant="destructive" onClick={finishExam}>
            Finish
          </Button>
        </div>
      </div>

      {showCalc && <CalculatorWidget />}

      <div className="flex gap-1 flex-wrap">
        {mock.questions.map((ques, i) => (
          <button
            key={ques.id}
            onClick={() => setCurrent(i)}
            className={cn(
              "w-8 h-8 rounded text-xs font-semibold border",
              i === current && "bg-primary text-primary-foreground",
              submitted.has(ques.id) && answers[ques.id] === ques.answer && "bg-green-100 text-green-800 border-green-300",
              submitted.has(ques.id) && answers[ques.id] !== ques.answer && "bg-red-100 text-red-800 border-red-300",
              answers[ques.id] !== undefined && !submitted.has(ques.id) && "bg-blue-50 border-blue-300"
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="mb-3 font-semibold">Question {current + 1} of {mock.questions.length}</div>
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
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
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
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  className="max-w-xs"
                />
              )}
              <Button
                size="sm"
                onClick={() => {
                  setSubmitted((prev) => new Set(prev).add(q.id));
                }}
                disabled={answers[q.id] === undefined}
              >
                Submit
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className={cn("font-semibold", answers[q.id] === q.answer ? "text-green-600" : "text-red-600")}>
                {answers[q.id] === q.answer ? "Correct!" : `Incorrect. Answer: ${q.answer}`}
              </div>
              <div className="text-sm text-muted-foreground">{q.explanation}</div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button size="sm" variant="outline" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
          Previous
        </Button>
        <Button size="sm" variant="outline" onClick={() => setCurrent((c) => Math.min(mock.questions.length - 1, c + 1))} disabled={current === mock.questions.length - 1}>
          Next
        </Button>
      </div>
    </div>
  );
}

function CalculatorWidget() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");

  const handleClick = (val: string) => {
    if (val === "C") {
      setDisplay("0");
      setExpression("");
    } else if (val === "=") {
      try {
        const result = eval(expression || display);
        setDisplay(String(result));
        setExpression("");
      } catch {
        setDisplay("Error");
      }
    } else {
      if (display === "0" || display === "Error") {
        setDisplay(val);
        setExpression(val);
      } else {
        setDisplay(display + val);
        setExpression(expression + val);
      }
    }
  };

  const buttons = ["7","8","9","/","4","5","6","*","1","2","3","-","0",".","C","+","="];
  return (
    <Card className="w-64">
      <CardContent className="p-3">
        <div className="bg-muted p-2 rounded text-right font-mono mb-2">{display}</div>
        <div className="grid grid-cols-4 gap-1">
          {buttons.map((b) => (
            <Button key={b} size="sm" variant={b === "=" ? "default" : "outline"} onClick={() => handleClick(b)}>
              {b}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1 mt-1">
          <Button size="sm" variant="outline" onClick={() => handleClick("(")}>(</Button>
          <Button size="sm" variant="outline" onClick={() => handleClick(")")}>)</Button>
          <Button size="sm" variant="outline" onClick={() => handleClick("Math.sqrt(")}>√</Button>
          <Button size="sm" variant="outline" onClick={() => handleClick("**")}>^</Button>
        </div>
      </CardContent>
    </Card>
  );
}
