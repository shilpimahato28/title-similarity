import { ValidationResult as ValidationResultType } from "../utils/titleValidation";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Ban,
  Merge,
  Clock,
  Globe,
  Lightbulb,
} from "lucide-react";
import { Separator } from "./ui/separator";
import { ScrollArea } from "./ui/scroll-area";

interface ValidationResultProps {
  result: ValidationResultType;
  title: string;
}

export function ValidationResult({ result, title }: ValidationResultProps) {
  const getStatusColor = (probability: number) => {
    if (probability >= 80) return "text-green-600";
    if (probability >= 50) return "text-yellow-600";
    if (probability >= 20) return "text-orange-600";
    return "text-red-600";
  };

  const getStatusIcon = () => {
    if (result.isValid && result.probability >= 80) {
      return <CheckCircle2 className="h-6 w-6 text-green-600" />;
    }
    if (result.probability >= 50) {
      return <AlertTriangle className="h-6 w-6 text-yellow-600" />;
    }
    return <XCircle className="h-6 w-6 text-red-600" />;
  };

  const getViolationIcon = (type: string) => {
    switch (type) {
      case "disallowed_words":
        return <Ban className="h-4 w-4" />;
      case "combination":
        return <Merge className="h-4 w-4" />;
      case "periodicity_addition":
        return <Clock className="h-4 w-4" />;
      case "cross_language":
        return <Globe className="h-4 w-4" />;
      case "conceptual_theme":
        return <Lightbulb className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Result Card */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              {getStatusIcon()}
              <div>
                <CardTitle className="text-2xl">Verification Result</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Title: <span className="font-semibold">{title}</span>
                </p>
              </div>
            </div>
            <Badge
              variant={result.isValid ? "default" : "destructive"}
              className="text-lg px-4 py-2"
            >
              {result.isValid ? "APPROVED" : "REJECTED"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Verification Probability */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Verification Probability
              </span>
              <span
                className={`text-3xl font-bold ${getStatusColor(
                  result.probability
                )}`}
              >
                {result.probability}%
              </span>
            </div>
            <Progress value={result.probability} className="h-3" />
            <p className="text-xs text-muted-foreground">
              {result.probability >= 80 &&
                "High probability - Title is likely to be approved"}
              {result.probability >= 50 &&
                result.probability < 80 &&
                "Moderate probability - Consider modifying the title"}
              {result.probability >= 20 &&
                result.probability < 50 &&
                "Low probability - Significant changes recommended"}
              {result.probability < 20 &&
                "Very low probability - Title requires major revision"}
            </p>
          </div>

          <Separator />

          {/* Similarity Score */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Maximum Similarity</span>
              <span className="text-2xl font-bold text-orange-600">
                {result.maxSimilarity}%
              </span>
            </div>
            <Progress
              value={result.maxSimilarity}
              className="h-2"
              indicatorClassName="bg-orange-500"
            />
            <p className="text-xs text-muted-foreground">
              Similarity threshold: 80% (titles above 80% will be rejected)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Violations */}
      {result.violations.length > 0 && (
        <Card className="border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="text-red-900 flex items-center gap-2">
              <XCircle className="h-5 w-5" />
              Violations Found ({result.violations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {result.violations.map((violation, index) => (
                <Alert
                  key={index}
                  variant="destructive"
                  className="bg-white"
                >
                  <div className="flex items-start gap-3">
                    {getViolationIcon(violation.type)}
                    <div className="flex-1 space-y-1">
                      <AlertTitle className="text-base">
                        {violation.message}
                      </AlertTitle>
                      {violation.details && violation.details.length > 0 && (
                        <AlertDescription>
                          <ul className="list-disc list-inside space-y-1 mt-2">
                            {violation.details.map((detail, idx) => (
                              <li key={idx} className="text-sm">
                                {detail}
                              </li>
                            ))}
                          </ul>
                        </AlertDescription>
                      )}
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Similar Titles */}
      {result.similarTitles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Similar Existing Titles ({result.similarTitles.length})
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              The following titles in our database are similar to your
              submission
            </p>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-2">
                {result.similarTitles.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                  >
                    <span className="font-medium">{item.title}</span>
                    <Badge
                      variant={
                        item.similarity > 80
                          ? "destructive"
                          : item.similarity > 60
                          ? "default"
                          : "secondary"
                      }
                    >
                      {item.similarity}% match
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {result.isValid && result.probability >= 80 && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-900">
            Title Approved for Submission
          </AlertTitle>
          <AlertDescription className="text-green-800">
            Your proposed title has passed all validation checks and has a high
            probability of being verified. You may proceed with the formal
            submission process.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
