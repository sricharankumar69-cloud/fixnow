import { InputHTMLAttributes, forwardRef, useId, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  id,
  label,
  error,
  hint,
  icon,
  rightElement,
  type,
  className = '',
  ...props
}, ref) => {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-sm font-medium text-charcoal">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={fieldId}
          aria-invalid={!!error}
          aria-describedby={error || hint ? fieldId + '-message' : undefined}
          ref={ref}
          type={inputType}
          className={`
            w-full rounded-xl border bg-white text-charcoal
            placeholder:text-slate/60 transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-electric/20 focus:border-electric
            ${icon ? 'pl-11' : 'pl-4'}
            ${isPassword || rightElement ? 'pr-11' : 'pr-4'}
            py-3 text-sm
            ${error ? 'border-error ring-1 ring-error/20' : 'border-border hover:border-slate/40'}
            ${className}
          `}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-slate hover:text-charcoal transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
        {rightElement && !isPassword && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1.5 text-xs text-error"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
      {hint && !error && (
        <p id={fieldId + '-message'} className="text-xs text-slate">{hint}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
