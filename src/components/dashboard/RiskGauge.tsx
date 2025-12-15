import { cn } from '@/lib/utils';

interface RiskGaugeProps {
  probability: number;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskGauge({ probability, size = 'md' }: RiskGaugeProps) {
  const percentage = Math.round(probability * 100);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (probability * circumference);
  
  const getRiskLevel = () => {
    if (probability < 0.3) return { label: 'Low Risk', color: 'text-success', stroke: 'stroke-success' };
    if (probability < 0.7) return { label: 'Medium Risk', color: 'text-warning', stroke: 'stroke-warning' };
    return { label: 'High Risk', color: 'text-danger', stroke: 'stroke-danger' };
  };

  const risk = getRiskLevel();
  
  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-36 h-36',
    lg: 'w-48 h-48',
  };

  const textSizes = {
    sm: 'text-xl',
    md: 'text-3xl',
    lg: 'text-4xl',
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className={cn('relative', sizeClasses[size])}>
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn('transition-all duration-1000 ease-out', risk.stroke)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold', textSizes[size], risk.color)}>
            {percentage}%
          </span>
        </div>
      </div>
      <span className={cn('font-semibold', risk.color)}>{risk.label}</span>
    </div>
  );
}
