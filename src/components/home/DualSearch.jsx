import React from 'react';
import { UnifiedSearch } from './UnifiedSearch';
import { motion } from 'framer-motion';

export function DualSearch() {
  return (
    <div className="w-full">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className="w-full"
      >
        <UnifiedSearch />
      </motion.div>
    </div>
  );
}
