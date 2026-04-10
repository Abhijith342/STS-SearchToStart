import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';

export default function Toast({ message, type, onClose }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Small delay to trigger animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    // Wait for exit animation before unmounting
    setTimeout(onClose, 300);
  };

  const isSuccess = type === 'success';

  return (
    <div 
      className={`pointer-events-auto flex items-center justify-between gap-4 p-4 rounded-xl shadow-2xl min-w-[300px] max-w-md transition-all duration-300 ease-out transform
        ${isVisible ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-12 opacity-0 scale-95'}
        ${isSuccess ? 'bg-bgSurface border-l-4 border-l-accentTeal' : 'bg-bgSurface border-l-4 border-l-accentRed'}
      `}
    >
      <div className="flex items-center gap-3">
        {isSuccess ? (
          <CheckCircle2 className="text-accentTeal" size={24} />
        ) : (
          <XCircle className="text-accentRed" size={24} />
        )}
        <span className="text-textPrimary text-sm font-medium leading-tight">
          {message}
        </span>
      </div>
      <button 
        onClick={handleClose}
        className="text-textMuted hover:text-textPrimary transition-colors ml-4"
      >
        <X size={18} />
      </button>
    </div>
  );
}
