import React from 'react';

interface BadgeProps {
  variant: 'success' | 'warning' | 'error' | 'neutral';
  children: React.ReactNode;
}

const variantClasses: Record<string, string> = {
  success: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
  warning: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
  error: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
  neutral: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
};

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}
