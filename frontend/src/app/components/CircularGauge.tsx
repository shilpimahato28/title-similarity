import { useEffect, useState } from "react";
import { motion } from "motion/react";

interface CircularGaugeProps {
  probability: number;
  maxSimilarity: number;
}

export function CircularGauge({
  probability,
  maxSimilarity,
}: CircularGaugeProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    setDisplayValue(probability);
  }, [probability]);

  const getColor = (prob: number) => {
    if (prob >= 80) return "#10b981"; // green
    if (prob >= 50) return "#f59e0b"; // yellow
    if (prob >= 30) return "#f97316"; // orange
    return "#ef4444"; // red
  };

  const getStatus = (prob: number) => {
    if (prob >= 80) return "HIGH APPROVAL";
    if (prob >= 50) return "MODERATE RISK";
    if (prob >= 30) return "HIGH RISK";
    return "REJECTION LIKELY";
  };

  const getStatusColor = (prob: number) => {
    if (prob >= 80) return "text-green-600";
    if (prob >= 50) return "text-yellow-600";
    if (prob >= 30) return "text-orange-600";
    return "text-red-600";
  };

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (probability / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-56 h-56">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="112"
            cy="112"
            r={radius}
            stroke="#e5e7eb"
            strokeWidth="16"
            fill="none"
          />
          {/* Animated Progress Circle */}
          <motion.circle
            cx="112"
            cy="112"
            r={radius}
            stroke={getColor(probability)}
            strokeWidth="16"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-center"
          >
            <div className="text-5xl font-bold" style={{ color: getColor(probability) }}>
              {displayValue}%
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              APPROVAL PROBABILITY
            </div>
          </motion.div>
        </div>
      </div>

      {/* Status Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className={`mt-4 px-4 py-2 rounded-full font-semibold text-sm ${getStatusColor(
          probability
        )} bg-gray-100`}
      >
        {getStatus(probability)}
      </motion.div>

      {/* Similarity Info */}
      <div className="mt-4 text-center">
        <div className="text-xs text-muted-foreground">Maximum Similarity</div>
        <div className="text-2xl font-bold text-gray-700">{maxSimilarity}%</div>
      </div>
    </div>
  );
}
