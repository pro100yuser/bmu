import { Link } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { topics } from "@/data/topics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { BookOpen, CheckCircle, Brain, Award } from "lucide-react";
import { cn, getGradeLetter, getGradeColor } from "@/lib/utils";

export default function Dashboard() {
  const { progress } = useApp();

  const completedTopics = progress.completedTopics.length;
  const totalTopics = topics.length;

  let totalQuizAnswered = 0;
  let totalQuizCorrect = 0;
  Object.values(progress.quizScores).forEach((s) => {
    totalQuizAnswered += s.total;
    totalQuizCorrect += s.correct;
  });

  let totalExercises = 0;
  let correctExercises = 0;
  Object.values(progress.exerciseScores).forEach((s) => {
    totalExercises += s.total;
    correctExercises += s.correct;
  });

  const quizPct = totalQuizAnswered > 0 ? (totalQuizCorrect / totalQuizAnswered) * 100 : 0;
  const quizGrade = getGradeLetter(quizPct);

  const topicPct = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Master Quantitative Methods II with interactive lessons, exercises, and quizzes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Topics Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedTopics} / {totalTopics}</div>
            <ProgressBar value={topicPct} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Quiz Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuizCorrect} / {totalQuizAnswered}</div>
            <div className={cn("text-sm font-semibold mt-1", getGradeColor(quizGrade))}>
              {quizPct.toFixed(1)}% · Grade {quizGrade}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Exercises</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{correctExercises} / {totalExercises}</div>
            <ProgressBar value={totalExercises > 0 ? (correctExercises / totalExercises) * 100 : 0} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn("text-2xl font-bold", getGradeColor(quizGrade))}>{quizGrade}</div>
            <div className="text-xs text-muted-foreground mt-1">Based on quiz performance</div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">All Topics</h2>
        <div className="space-y-3">
          {topics.map((topic) => {
            const isComplete = progress.completedTopics.includes(topic.id);
            const quizScore = progress.quizScores[topic.id];
            return (
              <Link key={topic.id} to={`/topic/${topic.id}`}>
                <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 text-primary font-bold rounded-lg px-3 py-2 text-sm">
                          W{topic.week}
                        </div>
                        <div>
                          <div className="font-semibold">{topic.title}</div>
                          <div className="text-sm text-muted-foreground">{topic.description}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <BookOpen className="h-4 w-4" />
                          {topic.concepts.length} concepts
                        </div>
                        <div className="flex items-center gap-1">
                          <Brain className="h-4 w-4" />
                          {topic.exercises.length} exercises
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4" />
                          {topic.quiz.length} quiz Qs
                        </div>
                        {isComplete && <CheckCircle className="h-5 w-5 text-green-500" />}
                        {quizScore && (
                          <span className={cn("font-semibold", getGradeColor(getGradeLetter((quizScore.correct / quizScore.total) * 100)))}>
                            {getGradeLetter((quizScore.correct / quizScore.total) * 100)}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
