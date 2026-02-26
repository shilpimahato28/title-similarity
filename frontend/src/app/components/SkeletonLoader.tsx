import { motion } from "motion/react";
import { Loader2 } from "lucide-react";

export function SkeletonLoader() {
  return (
    <div className="space-y-6">
      {/* Scanning Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center gap-3 p-6 bg-blue-50 border-2 border-blue-200 rounded-lg"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 className="h-6 w-6 text-blue-600" />
        </motion.div>
        <div className="text-blue-900 font-semibold">
          Scanning Database of 160,000 Titles...
        </div>
      </motion.div>

      {/* Gauge Skeleton */}
      <div className="flex flex-col items-center justify-center p-8">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-56 h-56 rounded-full bg-gray-200"
        />
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
          className="mt-4 w-32 h-8 bg-gray-200 rounded-full"
        />
      </div>

      {/* Conflict Cards Skeleton */}
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
            className="border-2 rounded-lg p-4 bg-white"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                className="h-5 w-32 bg-gray-200 rounded"
              />
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 + 0.1 }}
                className="h-6 w-24 bg-gray-200 rounded-full"
              />
            </div>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 + 0.2 }}
              className="h-8 w-full bg-gray-200 rounded mb-2"
            />
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 + 0.3 }}
              className="h-2 w-full bg-gray-200 rounded"
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
