import React from 'react';
import { AlertCircle, X } from 'lucide-react';

const ErrorAlert = ({ message, onDismiss }) => {
  if (!message) return null;
  return (
    <div className="flex items-start gap-3 bg-red-500/10 border-2 border-red-500/30 rounded-xl p-4 animate-fade-in-up">
      <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
      <p className="text-red-300 font-medium flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="text-red-400 hover:text-red-200 flex-shrink-0">
          <X size={18} />
        </button>
      )}
    </div>
  );
};

export default ErrorAlert;
