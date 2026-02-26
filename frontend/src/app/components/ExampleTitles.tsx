import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Lightbulb } from "lucide-react";
import { Badge } from "./ui/badge";

interface ExampleTitle {
  title: string;
  expectedResult: "approve" | "reject";
  reason: string;
}

const exampleTitles: ExampleTitle[] = [
  {
    title: "The Digital Tribune",
    expectedResult: "approve",
    reason: "Unique title with low similarity",
  },
  {
    title: "Times of India",
    expectedResult: "reject",
    reason: "Too similar to 'The Times of India' (98% match)",
  },
  {
    title: "Daily Hindu",
    expectedResult: "reject",
    reason: "Adds periodicity to existing title 'The Hindu'",
  },
  {
    title: "Police Times",
    expectedResult: "reject",
    reason: "Contains disallowed word 'Police'",
  },
  {
    title: "Hindu Indian Express",
    expectedResult: "reject",
    reason: "Combination of existing titles",
  },
  {
    title: "Innovation Weekly",
    expectedResult: "approve",
    reason: "Unique concept with no conflicts",
  },
];

interface ExampleTitlesProps {
  onTryExample: (title: string) => void;
}

export function ExampleTitles({ onTryExample }: ExampleTitlesProps) {
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          Try Example Titles
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Click any example to test the validation system
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {exampleTitles.map((example, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-auto p-4 justify-start text-left"
              onClick={() => onTryExample(example.title)}
            >
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{example.title}</span>
                  <Badge
                    variant={
                      example.expectedResult === "approve"
                        ? "default"
                        : "destructive"
                    }
                    className="text-xs"
                  >
                    {example.expectedResult === "approve"
                      ? "Should Pass"
                      : "Should Fail"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {example.reason}
                </p>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
