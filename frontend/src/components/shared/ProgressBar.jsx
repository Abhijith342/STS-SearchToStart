import { useEffect, useState } from 'react';

export default function ProgressBar({ score }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // Slight delay for translation animation
    const t = setTimeout(() => setWidth(score), 100);
    return () => clearTimeout(t);
  }, [score]);

  const getColor = () => {
    if (score >= 70) return 'bg-accentTeal';
    if (score >= 40) return 'bg-accentAmber';
    return 'bg-accentRed';
  };

  return (
    <div className="w-full h-2 bg-borderColor rounded-full overflow-hidden">
      <div 
        className={`h-full ${getColor()} animate-fill rounded-full`} 
        style={{ width: `${width}%` }} 
      />
    </div>
  );
}
