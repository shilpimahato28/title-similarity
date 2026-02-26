import { motion } from "motion/react";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { AlertTriangle } from "lucide-react";

interface ConflictCardProps {
  // NOTE: Some TS/JSX configs treat `key` as a normal prop; keep this optional to avoid type errors.
  key?: string | number;
  conflictingTitle: string;
  userTitle: string;
  matchType: "Phonetic" | "Semantic" | "Prefix/Suffix" | "Exact" | "Combination" | "Cross-Language";
  similarity: number;
  index: number;
}

export function ConflictCard({
  conflictingTitle,
  userTitle,
  matchType,
  similarity,
  index,
}: ConflictCardProps) {
  const getMatchTypeBadge = () => {
    const variants: Record<string, { variant: "default" | "destructive" | "secondary" | "outline"; color: string }> = {
      Phonetic: { variant: "secondary", color: "bg-purple-100 text-purple-700 border-purple-300" },
      Semantic: { variant: "secondary", color: "bg-blue-100 text-blue-700 border-blue-300" },
      "Prefix/Suffix": { variant: "secondary", color: "bg-green-100 text-green-700 border-green-300" },
      Exact: { variant: "destructive", color: "bg-red-100 text-red-700 border-red-300" },
      Combination: { variant: "secondary", color: "bg-orange-100 text-orange-700 border-orange-300" },
      "Cross-Language": { variant: "secondary", color: "bg-indigo-100 text-indigo-700 border-indigo-300" },
    };

    return variants[matchType] || variants["Semantic"];
  };

  const getSeverityColor = () => {
    if (similarity >= 90) return "text-red-600";
    if (similarity >= 70) return "text-orange-600";
    if (similarity >= 50) return "text-yellow-600";
    return "text-blue-600";
  };

  const badgeStyle = getMatchTypeBadge();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="border-2 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className={`h-5 w-5 mt-0.5 ${getSeverityColor()}`} />
          <div className="flex-1">
            <div className="font-semibold text-sm text-gray-900">
              Conflicting Title
            </div>
            <div className="text-lg font-bold text-gray-800 mt-1">
              {conflictingTitle}
            </div>
          </div>
        </div>
        <Badge className={`${badgeStyle.color} border`}>
          {matchType}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Similarity Score</span>
          <span className={`font-bold ${getSeverityColor()}`}>
            {similarity}%
          </span>
        </div>
        <Progress value={similarity} className="h-2" />
      </div>

      <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-muted-foreground">
        <span className="font-medium">Your title:</span> {userTitle}
      </div>
    </motion.div>
  );
}
