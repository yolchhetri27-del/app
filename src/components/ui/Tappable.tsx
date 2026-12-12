import { type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { spring, pressTap } from '@/lib/motion';

interface TappableProps extends HTMLMotionProps<'button'> {
  children: ReactNode;
}

export function Tappable({ children, className = '', ...props }: TappableProps) {
  return (
    <motion.button
      whileTap={pressTap}
      transition={spring}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
