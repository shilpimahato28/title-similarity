import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { CircularGauge } from "./components/CircularGauge";
import { ComplianceChecklist } from "./components/ComplianceChecklist";
import { ConflictCard } from "./components/ConflictCard";
import { ConceptOverlapAlert } from "./components/ConceptOverlapAlert";
import { SkeletonLoader } from "./components/SkeletonLoader";
import { useDebounce } from "./hooks/useDebounce";
import { ValidationResult } from "./utils/titleValidation";
import { Shield, Download, FileText, Search } from "lucide-react";

// Local helper functions (no longer imported)
const checkDisallowedWords = (title: string) => {
  const banned = ["police", "crime", "corruption", "cbi", "cid", "army", "navy", "court", "government", "minister"];
  return banned.filter(word => title.toLowerCase().includes(word));
};

const periodicityWords = ["daily", "weekly", "monthly", "dainik", "saptahik"];

export default function App() {
  const [inputTitle, setInputTitle] = useState("");
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const debouncedTitle = useDebounce(inputTitle, 500);

  // Real-time compliance checks
  const getComplianceChecks = (title: string) => {
    if (!title.trim()) {
      return [
        { id: "1", label: "No Prohibited Words", status: "pending" as const },
        { id: "2", label: "No Periodicity Addition", status: "pending" as const },
        { id: "3", label: "Uniqueness Check", status: "pending" as const },
        { id: "4", label: "Length Requirements", status: "pending" as const },
      ];
    }

    const disallowedFound = checkDisallowedWords(title);
    const titleLower = title.toLowerCase();
    const hasPeriodicityWord = periodicityWords.some((word) => titleLower.includes(word));
    const isLengthValid = title.trim().length >= 3 && title.trim().length <= 100;

    return [
      {
        id: "1",
        label: "No Prohibited Words",
        status: disallowedFound.length === 0 ? ("pass" as const) : ("fail" as const),
        message: disallowedFound.length > 0
          ? `Contains: ${disallowedFound.join(", ")}`
          : "No government or sensitive keywords detected",
      },
      {
        id: "2",
        label: "No Periodicity Addition",
        status: hasPeriodicityWord ? ("warning" as const) : ("pass" as const),
        message: hasPeriodicityWord
          ? "Warning: Contains periodicity words (daily, weekly, etc.)"
          : "No periodicity modifiers detected",
      },
      {
        id: "3",
        label: "Uniqueness Check",
        status: validationResult
          ? validationResult.maxSimilarity < 80 ? ("pass" as const) : ("fail" as const)
          : ("pending" as const),
        message: validationResult
          ? validationResult.maxSimilarity < 80
            ? "Title is sufficiently unique"
            : `Too similar to existing titles (${validationResult.maxSimilarity}%)`
          : "Waiting for validation...",
      },
      {
        id: "4",
        label: "Length Requirements",
        status: isLengthValid ? ("pass" as const) : ("fail" as const),
        message: isLengthValid
          ? `Valid length (${title.trim().length} characters)`
          : title.trim().length < 3
          ? "Title too short (minimum 3 characters)"
          : "Title too long (maximum 100 characters)",
      },
    ];
  };

  // Trigger validation when debounced title changes
  useEffect(() => {
    if (!debouncedTitle.trim()) {
      setValidationResult(null);
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();

    fetch("http://127.0.0.1:8000/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: debouncedTitle }),
      signal: controller.signal
    })
      .then(res => res.json())
      .then(data => {
        const result: ValidationResult = {
          isValid: data.approved,
          probability: parseFloat(data.verification_probability),
          maxSimilarity: parseFloat(data.max_similarity_score),
          violations: data.rejection_reasons || [],
          similarTitles: (data.detailed_checks?.similar_titles || []).map((t: any) => ({
            title: t.title,
            similarity: Math.round(t.final_score * 100),
            matchType: t.phonetic_score > t.fuzzy_score ? "phonetic" : "fuzzy"
          })),
          conceptTheme: data.detailed_checks?.ai_analysis?.conceptual_matches?.length > 0
            ? {
                theme: "Conceptual Match",
                similarTitles: data.detailed_checks.ai_analysis.conceptual_matches
              }
            : undefined
        };
        setValidationResult(result);
        setIsLoading(false);
      })
      .catch(err => {
        if (err.name !== "AbortError") {
          console.error("Backend error:", err);
          setValidationResult({
            isValid: false,
            probability: 0,
            maxSimilarity: 0,
            violations: ["Could not connect to backend. Make sure uvicorn is running on port 8000."],
            similarTitles: [],
            conceptTheme: undefined
          });
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedTitle]);

  const handleDownloadReport = () => {
    if (!validationResult) return;

    const report = {
      title: inputTitle,
      timestamp: new Date().toISOString(),
      verificationProbability: validationResult.probability,
      maxSimilarity: validationResult.maxSimilarity,
      status: validationResult.isValid ? "APPROVED" : "REJECTED",
      violations: validationResult.violations,
      similarTitles: validationResult.similarTitles,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prgi-compliance-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const complianceChecks = getComplianceChecks(inputTitle);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white shadow-lg">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, type: "spring" }}
              className="p-3 bg-white/10 backdrop-blur rounded-xl"
            >
              <Shield className="h-10 w-10" />
            </motion.div>
            <div>
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-4xl font-bold"
              >
                PRGI Title Verification System
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-blue-100 mt-1"
              >
                Press Registrar General of India - Publication Title Uniqueness & Compliance Validator
              </motion.p>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="bg-white border-b shadow-sm"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <FileText className="h-4 w-4" />
              <span className="font-semibold">Database:</span>
              <span className="text-blue-600 font-bold">224 Registered Titles</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Search className="h-4 w-4" />
              <span>Real-Time Validation Enabled</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT PANE */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="space-y-6"
          >
            <Card className="border-2 border-blue-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Search className="h-6 w-6 text-blue-600" />
                  Proposed Title
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Enter your publication title below for real-time verification
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <Input
                    type="text"
                    placeholder="e.g., The Morning Chronicle"
                    value={inputTitle}
                    onChange={(e) => setInputTitle(e.target.value)}
                    className="h-16 text-lg font-semibold border-2 focus:border-blue-500"
                  />

                  {inputTitle && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-muted-foreground"
                    >
                      Character count: {inputTitle.length} / 100
                    </motion.div>
                  )}

                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 text-blue-600 text-sm font-medium"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"
                      />
                      Analyzing title...
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>

            <ComplianceChecklist checks={complianceChecks} />

            <Card className="border-blue-100">
              <CardHeader>
                <CardTitle className="text-lg">Try These Examples</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {["Namaskar", "Dawn Dispatch", "Police Times", "Daily Hindu"].map((example) => (
                    <Button
                      key={example}
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setInputTitle(example)}
                    >
                      {example}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* RIGHT PANE */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="space-y-6"
          >
            <Card className="border-2 border-indigo-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl">Verification Verdict</CardTitle>
                  {validationResult && (
                    <Button variant="outline" size="sm" onClick={handleDownloadReport} className="gap-2">
                      <Download className="h-4 w-4" />
                      Download Report
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-8">
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <SkeletonLoader key="loader" />
                  ) : validationResult ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.5 }}
                      className="space-y-6"
                    >
                      <div className="flex justify-center">
                        <CircularGauge
                          probability={validationResult.probability}
                          maxSimilarity={validationResult.maxSimilarity}
                        />
                      </div>

                      {validationResult.conceptTheme && (
                        <ConceptOverlapAlert
                          theme={validationResult.conceptTheme.theme}
                          similarTitles={validationResult.conceptTheme.similarTitles.slice(0, 3)}
                        />
                      )}

                      {validationResult.similarTitles.length > 0 && (
                        <div className="space-y-4">
                          <h3 className="text-lg font-bold text-gray-900">
                            Semantic & Phonetic Conflicts
                          </h3>
                          <div className="space-y-3">
                            {validationResult.similarTitles.slice(0, 5).map((item, index) => (
                              <ConflictCard
                                key={index}
                                conflictingTitle={item.title}
                                userTitle={inputTitle}
                                matchType={item.matchType}
                                similarity={item.similarity}
                                index={index}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className={`p-6 rounded-lg border-2 ${
                          validationResult.isValid
                            ? "bg-green-50 border-green-300"
                            : "bg-red-50 border-red-300"
                        }`}
                      >
                        <div className="text-center">
                          <div className={`text-3xl font-bold mb-2 ${
                            validationResult.isValid ? "text-green-700" : "text-red-700"
                          }`}>
                            {validationResult.isValid ? "✓ APPROVED FOR SUBMISSION" : "✗ REJECTED"}
                          </div>
                          <p className={`text-sm ${
                            validationResult.isValid ? "text-green-700" : "text-red-700"
                          }`}>
                            {validationResult.isValid
                              ? "This title meets all compliance requirements and can proceed to formal registration."
                              : `This title has ${validationResult.violations.length} violation(s) and cannot be registered.`}
                          </p>

                          {/* Show rejection reasons */}
                          {!validationResult.isValid && validationResult.violations.length > 0 && (
                            <div className="mt-4 text-left space-y-1">
                              {validationResult.violations.map((v, i) => (
                                <div key={i} className="text-xs text-red-600 bg-red-100 rounded px-3 py-1">
                                  • {v}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-16"
                    >
                      <Shield className="h-24 w-24 mx-auto text-gray-300 mb-4" />
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">
                        Ready for Verification
                      </h3>
                      <p className="text-gray-500">
                        Enter a title in the left panel to begin analysis
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white mt-12 py-6">
        <div className="container mx-auto px-6 text-center">
          <p className="text-blue-100">© 2026 Press Registrar General of India (PRGI)</p>
          <p className="text-blue-200 text-sm mt-1">
            Title Verification System v2.0 - High-Performance React Dashboard
          </p>
        </div>
      </footer>
    </div>
  );
}