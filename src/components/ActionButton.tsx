import { Loader } from 'lucide-react';
import type { ReactNode } from 'react';

interface ActionButtonProps {
  onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  loading?: boolean;
  disabled?: boolean;
  loadingText?: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  icon?: ReactNode;
  loadingIcon?: ReactNode;
  fullWidth?: boolean;
}

export function ActionButton({
  onClick,
  loading = false,
  disabled = false,
  loadingText,
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  icon,
  loadingIcon,
  fullWidth = false,
}: ActionButtonProps) {
  const isDisabled = disabled || loading;

  const baseClasses = 'font-medium transition rounded-lg flex items-center justify-center gap-2';

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3',
    lg: 'px-6 py-4 text-lg',
  };

  const variantClasses = {
    primary: `bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed`,
    secondary: `bg-slate-700 text-white hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed`,
    danger: `bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed`,
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${widthClass} ${className}`}
    >
      {loading ? (
        <>
          {loadingIcon || <Loader size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} className="animate-spin" />}
          {loadingText && <span>{loadingText}</span>}
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
}
