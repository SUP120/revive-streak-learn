import { cn } from "@/lib/utils";

interface ProgressRingProps {
  progress: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
  className?: string;
}

export const ProgressRing = ({ 
  progress, 
  size = 'md', 
  showPercentage = true,
  className 
}: ProgressRingProps) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { width: 40, height: 40, strokeWidth: 3, fontSize: 'text-xs' };
      case 'lg':
        return { width: 80, height: 80, strokeWidth: 4, fontSize: 'text-sm' };
      default:
        return { width: 60, height: 60, strokeWidth: 3, fontSize: 'text-xs' };
    }
  };

  const { width, height, strokeWidth, fontSize } = getSizeStyles();
  const radius = (width - strokeWidth * 2) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={cn("relative inline-flex", className)}>
      <svg
        width={width}
        height={height}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={width / 2}
          cy={height / 2}
          r={radius}
          stroke="hsl(var(--border))"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="opacity-20"
        />
        {/* Progress circle */}
        <circle
          cx={width / 2}
          cy={height / 2}
          r={radius}
          stroke="hsl(var(--primary))"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
          style={{
            filter: 'drop-shadow(0 2px 4px hsl(var(--primary) / 0.3))'
          }}
        />
      </svg>
      
      {showPercentage && (
        <div className={cn(
          "absolute inset-0 flex items-center justify-center font-semibold text-primary",
          fontSize
        )}>
          {Math.round(progress)}%
        </div>
      )}
    </div>
  );
};