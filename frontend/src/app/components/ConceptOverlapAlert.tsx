import { motion } from "motion/react";
import { Lightbulb, TrendingUp } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Badge } from "./ui/badge";

interface ConceptOverlapAlertProps {
  theme: string;
  similarTitles: string[];
}

export function ConceptOverlapAlert({
  theme,
  similarTitles,
}: ConceptOverlapAlertProps) {
  const themeColors: Record<string, { bg: string; border: string; text: string }> = {
    morning: { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800" },
    evening: { bg: "bg-indigo-50", border: "border-indigo-300", text: "text-indigo-800" },
    business: { bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-800" },
    youth: { bg: "bg-purple-50", border: "border-purple-300", text: "text-purple-800" },
    sports: { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-800" },
  };

  const colors = themeColors[theme.toLowerCase()] || themeColors.business;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <Alert className={`${colors.bg} ${colors.border} border-2`}>
        <div className="flex items-start gap-3">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Lightbulb className={`h-5 w-5 ${colors.text}`} />
          </motion.div>
          <div className="flex-1">
            <AlertTitle className={`${colors.text} font-bold flex items-center gap-2`}>
              Conceptual Theme Detected
              <Badge variant="outline" className={`${colors.text} border-current`}>
                <TrendingUp className="h-3 w-3 mr-1" />
                Theme: {theme}
              </Badge>
            </AlertTitle>
            <AlertDescription className={`${colors.text} mt-2`}>
              Your proposed title shares conceptual similarities with existing
              publications in this thematic category:
              <div className="mt-3 space-y-2">
                {similarTitles.map((title, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
                    className="flex items-center gap-2"
                  >
                    <div className={`h-2 w-2 rounded-full ${colors.text.replace('text', 'bg')}`} />
                    <span className="font-medium">{title}</span>
                  </motion.div>
                ))}
              </div>
            </AlertDescription>
          </div>
        </div>
      </Alert>
    </motion.div>
  );
}
