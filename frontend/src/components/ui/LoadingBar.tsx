import { motion } from 'framer-motion';

export function LoadingBar() {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
      <motion.div
        className="h-full w-1/3 rounded-full bg-gradient-to-r from-accent-400 via-cyan-300 to-coral-400"
        animate={{ x: ['-20%', '130%'] }}
        transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}