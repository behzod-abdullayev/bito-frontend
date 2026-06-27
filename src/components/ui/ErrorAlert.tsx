import { AlertCircle, X } from 'lucide-react';

interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
      <p className="flex-1 text-sm text-red-700 dark:text-red-300">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} aria-label="Dismiss" className="text-red-400 hover:text-red-600 dark:hover:text-red-300">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
