import { topics } from "@/data/topics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { BlockMath } from "react-katex";
import jsPDF from "jspdf";

export default function FormulaSheetPage() {
  const downloadAll = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("QMII Complete Formula Sheet", 20, 20);
    let y = 35;
    topics.forEach((topic) => {
      if (y > 250) { doc.addPage(); y = 20; }
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(`${topic.week}. ${topic.title}`, 20, y);
      y += 10;
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      topic.formulas.forEach((f) => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.setFont("helvetica", "bold");
        doc.text(f.name, 25, y);
        y += 6;
        doc.setFont("helvetica", "normal");
        doc.text(f.description, 30, y);
        y += 8;
      });
      y += 5;
    });
    doc.save("qmii-formula-sheet.pdf");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Complete Formula Sheet</h1>
          <p className="text-muted-foreground">All formulas from every topic in one place.</p>
        </div>
        <Button onClick={downloadAll}>
          <Download className="h-4 w-4 mr-1" /> Download All
        </Button>
      </div>

      <div className="space-y-6">
        {topics.map((topic) => (
          <Card key={topic.id}>
            <CardHeader>
              <CardTitle>Week {topic.week}: {topic.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {topic.formulas.map((f, i) => (
                  <div key={i} className="border rounded-lg p-4">
                    <div className="font-semibold mb-2">{f.name}</div>
                    <div className="bg-muted p-3 rounded-lg text-center mb-2 overflow-x-auto">
                      <BlockMath math={f.formula} />
                    </div>
                    <div className="text-sm text-muted-foreground">{f.description}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
