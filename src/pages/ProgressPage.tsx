import { useApp } from "@/contexts/AppContext";
import { topics } from "@/data/topics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RotateCcw, CheckCircle } from "lucide-react";
import { cn, getGradeLetter, getGradeColor } from "@/lib/utils";
import { Link } from "react-router-dom";

export default function ProgressPage() {
  const { progress, resetProgress, resetTopic } = useApp();

  let answeredEx = 0;
  let correctEx = 0;
  Object.values(progress.exerciseScores).forEach((s) => {
    answeredEx += s.total;
    correctEx += s.correct;
  });

  let answeredQuiz = 0;
  let correctQuiz = 0;
  Object.values(progress.quizScores).forEach((s) => {
    answeredQuiz += s.total;
    correctQuiz += s.correct;
  });

  const quizPct = answeredQuiz > 0 ? (correctQuiz / answeredQuiz) * 100 : 0;
  const exPct = answeredEx > 0 ? (correctEx / answeredEx) * 100 : 0;
  const topicPct = topics.length > 0 ? (progress.completedTopics.length / topics.length) * 100 : 0;

  const quizGrade = getGradeLetter(quizPct);
  const exGrade = getGradeLetter(exPct);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Your Progress</h1>
          <p className="text-muted-foreground">Track your learning journey across all topics.</p>
        </div>
        <Button variant="destructive" size="sm" onClick={resetProgress}>
          <RotateCcw className="h-4 w-4 mr-1" /> Reset All Progress
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Topics Completed</CardTitle></CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.completedTopics.length}/{topics.length}</div>
            <Progress value={topicPct} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Quiz Performance</CardTitle></CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{correctQuiz}/{answeredQuiz}</div>
            <div className={cn("text-sm font-semibold mt-1", getGradeColor(quizGrade))}>
              {quizPct.toFixed(1)}% · Grade {quizGrade}
            </div>
            <Progress value={quizPct} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Exercise Performance</CardTitle></CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{correctEx}/{answeredEx}</div>
            <div className={cn("text-sm font-semibold mt-1", getGradeColor(exGrade))}>
              {exPct.toFixed(1)}% · Grade {exGrade}
            </div>
            <Progress value={exPct} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Topic Breakdown</h2>
        <div className="space-y-3">
          {topics.map((topic) => {
            const quizScore = progress.quizScores[topic.id];
            const isComplete = progress.completedTopics.includes(topic.id);
            const hasQuiz = !!quizScore;
            const quizPctLocal = quizScore ? (quizScore.correct / quizScore.total) * 100 : 0;

            return (
              <Card key={topic.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 text-primary font-bold rounded-lg px-3 py-2 text-sm">
                        W{topic.week}
                      </div>
                      <div>
                        <Link to={`/topic/${topic.id}`} className="font-semibold hover:text-primary">
                          {topic.title}
                        </Link>
                        <div className="text-xs text-muted-foreground flex gap-2 mt-1">
                          <span>{topic.exercises.length} exercises</span>
                          <span>{topic.quiz.length} quiz Qs</span>
                          <span>{topic.mockExams.length} mocks</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {isComplete && <CheckCircle className="h-5 w-5 text-green-500" />}
                      {hasQuiz && (
                        <div className="text-center">
                          <div className={cn("font-bold", getGradeColor(getGradeLetter(quizPctLocal)))}>
                            {getGradeLetter(quizPctLocal)}
                          </div>
                          <div className="text-xs text-muted-foreground">Quiz</div>
                        </div>
                      )}
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => resetTopic(topic.id)} title="Reset Topic">
                          <RotateCcw className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
