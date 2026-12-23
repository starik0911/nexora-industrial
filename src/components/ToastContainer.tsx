import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertTriangle, X, ArrowRight } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => {
          const Icon =
            t.variant === 'warning'
              ? AlertTriangle
              : t.variant === 'info'
              ? Info
              : CheckCircle2;
          const accentBar =
            t.variant === 'warning'
              ? 'bg-[#C84B1D]'
              : t.variant === 'info'
              ? 'bg-[#111214]'
              : 'bg-[#1F6E4A]';
          const iconColor =
            t.variant === 'warning'
              ? 'text-[#C84B1D]'
              : t.variant === 'info'
              ? 'text-[#111214]'
              : 'text-[#1F6E4A]';

          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="pointer-events-auto bg-white border border-[#D8D5CE] rounded-sm shadow-xl shadow-black/10 overflow-hidden flex"
            >
              <div className={`w-1 shrink-0 ${accentBar}`} />
              <div className="p-3.5 flex items-start gap-3 flex-1 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-[#111214]">{t.title}</div>
                  {t.description && (
                    <div className="text-xs text-[#57554E] mt-0.5 leading-relaxed">{t.description}</div>
                  )}
                  {t.actionLabel && t.actionPath && (
                    <button
                      onClick={() => {
                        navigate(t.actionPath!);
                        dismissToast(t.id);
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C84B1D] hover:text-[#9E3712] transition-colors cursor-pointer"
                    >
                      {t.actionLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  onClick={() => dismissToast(t.id)}
                  className="text-[#8E8A80] hover:text-[#111214] transition-colors cursor-pointer"
                  aria-label="Закрыть"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
