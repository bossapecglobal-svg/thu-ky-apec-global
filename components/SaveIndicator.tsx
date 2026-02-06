'use client';

import { Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

interface SaveIndicatorProps {
  isSaving: boolean;
  lastSaved: Date | null;
  error: Error | null;
}

export default function SaveIndicator({ isSaving, lastSaved, error }: SaveIndicatorProps) {
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!isSaving && lastSaved && !error) {
      setShowSuccess(true);
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSaving, lastSaved, error]);

  if (error) {
    return null;
  }

  return (
    <AnimatePresence>
      {isSaving && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-2 text-sm text-amber-600"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-4 h-4 border-2 border-amber-400 border-t-amber-600 rounded-full"
          />
          <span>Đang lưu...</span>
        </motion.div>
      )}
      {showSuccess && !isSaving && !error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-2 text-sm text-green-600"
        >
          <Check size={16} />
          <span>Đã lưu</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
