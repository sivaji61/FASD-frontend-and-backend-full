import React from 'react';
import { CheckCircle, X } from 'lucide-react';

const SuccessAlert = ({ message, onDismiss }) => {
  if (!message) return null;
  return (
    <div className="flex items-start gap-3 bg-green-500/10 border-2 border-green-500/30 rounded-xl p-4 animate-fade-in-up">
      <CheckCircle size={20} className="text-green-400 flex-shrink-0 mt-0.5" />
      <p className="text-green-300 font-medium flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="text-green-400 hover:text-green-200 flex-shrink-0">
          <X size={18} />
        </button>
      )}
    </div>
  );
};

export default SuccessAlert;
