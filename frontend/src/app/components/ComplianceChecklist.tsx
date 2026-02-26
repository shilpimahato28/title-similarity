import { motion } from "motion/react";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface ComplianceCheck {
  id: string;
  label: string;
  status: "pass" | "fail" | "warning" | "pending";
  message?: string;
}

interface ComplianceChecklistProps {
  checks: ComplianceCheck[];
}

export function ComplianceChecklist({ checks }: ComplianceChecklistProps) {
  const getIcon = (status: string) => {
    switch (status) {
      case "pass":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case "fail":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return (
          <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
        );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pass":
        return "bg-green-50 border-green-200";
      case "fail":
        return "bg-red-50 border-red-200";
      case "warning":
        return "bg-yellow-50 border-yellow-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <Card className="border-2">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Real-Time Compliance Checks</CardTitle>
        <p className="text-sm text-muted-foreground">
          Automated validation as you type
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {checks.map((check, index) => (
            <motion.div
              key={check.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={`p-3 rounded-lg border transition-all ${getStatusColor(
                check.status
              )}`}
            >
              <div className="flex items-start gap-3">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 + 0.1 }}
                >
                  {getIcon(check.status)}
                </motion.div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{check.label}</div>
                  {check.message && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {check.message}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
