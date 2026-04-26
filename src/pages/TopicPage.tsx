import { useState } from "react";
import { useParams } from "react-router-dom";
import { topics } from "@/data/topics";
import { useApp } from "@/contexts/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn, getDifficultyColor, getDifficultyLabel, getGradeLetter, getGradeColor } from "@/lib/utils";
import { RotateCcw, PlayCircle, BookOpen, Sigma, Dumbbell, Trophy, Timer, ExternalLink, Download } from "lucide-react";
import ExercisePlayer from "@/components/ExercisePlayer";
import QuizTaker from "@/components/QuizTaker";
import MockExamLauncher from "@/components/MockExamLauncher";
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';
import jsPDF from 'jspdf';

export default function TopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const topic = topics.find((t) => t.id === topicId);
  const { progress, setProgress, resetTopic, resetQuiz, resetExercises } = useApp();
  const [activeTab, setActiveTab] = useState("theory");

  if (!topic) return <div>Topic not found</div>;

  const isComplete = progress.completedTopics.includes(topic.id);
  const quizScore = progress.quizScores[topic.id];
  const exScore = progress.exerciseScores[topic.id];

  const toggleComplete = () => {
    setProgress((prev) => ({
      ...prev,
      completedTopics: isComplete
        ? prev.completedTopics.filter((t) => t !== topic.id)
        : [...prev.completedTopics, topic.id],
    }));
  };

  const downloadCheatsheet = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`${topic.title} - Cheatsheet`, 20, 20);
    doc.setFontSize(12);
    let y = 40;
    topic.cheatsheet.forEach((section) => {
      doc.setFont("helvetica", "bold");
      doc.text(section.title, 20, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      section.items.forEach((item) => {
        doc.text(`• ${item}`, 25, y);
        y += 6;
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
      });
      y += 8;
    });
    doc.save(`${topic.id}-cheatsheet.pdf`);
  };

  const downloadFormulas = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`${topic.title} - Formula Sheet`, 20, 20);
    doc.setFontSize(12);
    let y = 40;
    topic.formulas.forEach((f) => {
      doc.setFont("helvetica", "bold");
      doc.text(f.name, 20, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.text(f.description, 25, y);
      y += 12;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });
    doc.save(`${topic.id}-formulas.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline">Week {topic.week}</Badge>
            {isComplete && <Badge className="bg-green-100 text-green-800">Completed</Badge>}
          </div>
          <h1 className="text-3xl font-bold">{topic.title}</h1>
          <p className="text-muted-foreground mt-1">{topic.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => resetTopic(topic.id)}>
            <RotateCcw className="h-4 w-4 mr-1" /> Reset Topic
          </Button>
          <Button size="sm" onClick={toggleComplete} variant={isComplete ? "secondary" : "default"}>
            {isComplete ? "Mark Incomplete" : "Mark Complete"}
          </Button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Badge variant="secondary">{topic.concepts.length} concepts</Badge>
        <Badge variant="secondary">{topic.examples.length} examples</Badge>
        <Badge variant="secondary">{topic.exercises.length} exercises</Badge>
        <Badge variant="secondary">{topic.quiz.length} quiz Qs</Badge>
        <Badge variant="secondary">{topic.mockExams.length} mocks</Badge>
        {quizScore && (
          <Badge className={cn(getGradeColor(getGradeLetter((quizScore.correct / quizScore.total) * 100)))}>
            Quiz: {getGradeLetter((quizScore.correct / quizScore.total) * 100)} ({Math.round((quizScore.correct / quizScore.total) * 100)}%)
          </Badge>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="theory"><BookOpen className="h-4 w-4 mr-1" />Theory</TabsTrigger>
          <TabsTrigger value="formulas"><Sigma className="h-4 w-4 mr-1" />Formulas ({topic.formulas.length})</TabsTrigger>
          <TabsTrigger value="examples"><PlayCircle className="h-4 w-4 mr-1" />Examples ({topic.examples.length})</TabsTrigger>
          <TabsTrigger value="exercises"><Dumbbell className="h-4 w-4 mr-1" />Exercises ({topic.exercises.length})</TabsTrigger>
          <TabsTrigger value="quiz"><Trophy className="h-4 w-4 mr-1" />Quiz ({topic.quiz.length})</TabsTrigger>
          <TabsTrigger value="mocks"><Timer className="h-4 w-4 mr-1" />Mocks ({topic.mockExams.length})</TabsTrigger>
          <TabsTrigger value="videos"><ExternalLink className="h-4 w-4 mr-1" />Videos</TabsTrigger>
          <TabsTrigger value="cheatsheet"><Download className="h-4 w-4 mr-1" />Cheatsheet</TabsTrigger>
        </TabsList>

        <TabsContent value="theory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Key Concepts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {topic.concepts.map((c, i) => (
                <div key={i} className="border-l-4 border-primary pl-4 py-2">
                  <div className="font-semibold">{i + 1}. {c.title}</div>
                  <div className="text-muted-foreground text-sm mt-1">{c.content}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="formulas" className="space-y-4">
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={downloadFormulas}>
              <Download className="h-4 w-4 mr-1" /> Download Formulas
            </Button>
          </div>
          <div className="grid gap-4">
            {topic.formulas.map((f, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="font-semibold mb-2">{f.name}</div>
                  <div className="bg-muted p-3 rounded-lg text-center mb-2 overflow-x-auto">
                    <BlockMath math={f.formula} />
                  </div>
                  <div className="text-sm text-muted-foreground">{f.description}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="examples" className="space-y-4">
          {["easy", "medium", "hard", "extra-hard"].map((diff) => {
            const examples = topic.examples.filter((e) => e.difficulty === diff);
            if (examples.length === 0) return null;
            return (
              <div key={diff}>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <Badge className={getDifficultyColor(diff)}>{getDifficultyLabel(diff)}</Badge>
                </h3>
                <div className="space-y-3">
                  {examples.map((ex) => (
                    <ExampleCard key={ex.id} example={ex} />
                  ))}
                </div>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="exercises" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {exScore ? `${exScore.correct}/${exScore.total} correct` : "Not started"}
            </div>
            <Button size="sm" variant="outline" onClick={() => resetExercises(topic.id)}>
              <RotateCcw className="h-4 w-4 mr-1" /> Reset
            </Button>
          </div>
          {["easy", "medium", "hard", "extra-hard"].map((diff) => {
            const exercises = topic.exercises.filter((e) => e.difficulty === diff);
            if (exercises.length === 0) return null;
            return (
              <div key={diff}>
                <h3 className="text-lg font-semibold mb-2">
                  <Badge className={getDifficultyColor(diff)}>{getDifficultyLabel(diff)}</Badge>
                  <span className="ml-2 text-sm font-normal text-muted-foreground">{exercises.length} exercises</span>
                </h3>
                <div className="space-y-3">
                  {exercises.map((ex) => (
                    <ExercisePlayer key={ex.id} exercise={ex} topicId={topic.id} />
                  ))}
                </div>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="quiz" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {quizScore ? `${quizScore.correct}/${quizScore.total} correct · Grade ${getGradeLetter((quizScore.correct / quizScore.total) * 100)}` : "Not started"}
            </div>
            <Button size="sm" variant="outline" onClick={() => resetQuiz(topic.id)}>
              <RotateCcw className="h-4 w-4 mr-1" /> Reset Quiz
            </Button>
          </div>
          <QuizTaker questions={topic.quiz} topicId={topic.id} />
        </TabsContent>

        <TabsContent value="mocks" className="space-y-4">
          <div className="grid gap-4">
            {topic.mockExams.map((mock) => (
              <MockExamLauncher key={mock.id} mock={mock} topicId={topic.id} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="videos" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {topic.videos.map((v, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="font-semibold mb-2">{v.title}</div>
                  <Badge variant="outline" className="mb-2">{v.source}</Badge>
                  <a href={v.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm block mt-2">
                    Watch on {v.source} →
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cheatsheet" className="space-y-4">
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={downloadCheatsheet}>
              <Download className="h-4 w-4 mr-1" /> Download Cheatsheet
            </Button>
          </div>
          <div className="grid gap-4">
            {topic.cheatsheet.map((section, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle>{section.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {section.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span className="text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ExampleCard({ example }: { example: any }) {
  const [showSolution, setShowSolution] = useState(false);
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge className={getDifficultyColor(example.difficulty)}>{getDifficultyLabel(example.difficulty)}</Badge>
          <span className="font-semibold">{example.title}</span>
        </div>
        <div className="text-sm mb-3">{example.problem}</div>
        <Button size="sm" variant="outline" onClick={() => setShowSolution(!showSolution)}>
          {showSolution ? "Hide Solution" : "Show Step-by-Step Solution"}
        </Button>
        {showSolution && (
          <div className="mt-3 space-y-2 border-t pt-3">
            {example.steps.map((step: any, i: number) => (
              <div key={i} className="bg-muted p-3 rounded-lg">
                <div className="font-semibold text-sm">Step {i + 1}: {step.title}</div>
                <div className="text-sm text-muted-foreground mt-1">{step.explanation}</div>
                {step.calculation && (
                  <div className="text-sm font-mono mt-1 bg-background p-2 rounded">{step.calculation}</div>
                )}
                {step.formula && (
                  <div className="mt-1 overflow-x-auto">
                    <BlockMath math={step.formula} />
                  </div>
                )}
              </div>
            ))}
            <div className="font-semibold text-green-600 dark:text-green-400">
              Answer: {example.answer}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
