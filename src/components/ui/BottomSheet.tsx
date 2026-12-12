import { type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { sheetVariants, backdropVariants, springSoft } from '@/lib/motion';

export function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 z-50 bg-espresso/45 backdrop-blur-[2px]"
          />
          <motion.div
            variants={sheetVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 700) onClose();
            }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md rounded-t-[28px] bg-cream-soft border-t border-espresso/10 shadow-float max-h-[85vh] flex flex-col"
          >
            <div className="pt-3 pb-1 flex justify-center">
              <span className="w-10 h-1.5 rounded-full bg-espresso/15" />
            </div>
            {title && (
              <div className="flex items-center justify-between px-5 pb-2">
                <h3 className="font-display text-lg font-semibold text-espresso">{title}</h3>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-espresso/5 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <X className="w-4 h-4 text-espresso/60" />
                </button>
              </div>
            )}
            <div className="overflow-y-auto px-5 pb-8">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function SheetDelay({ children, i = 0 }: { children: ReactNode; i?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...springSoft, delay: 0.05 * i }}
    >
      {children}
    </motion.div>
  );
}
