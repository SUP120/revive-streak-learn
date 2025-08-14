import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  variant?: 'default' | 'accent' | 'streak' | 'primary';
  className?: string;
}

export const StatsCard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  variant = 'default',
  className 
}: StatsCardProps) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'accent':
        return "gradient-success text-white border-0";
      case 'streak':
        return "gradient-streak text-white border-0";
      case 'primary':
        return "gradient-primary text-white border-0";
      default:
        return "gradient-card border-border/50";
    }
  };

  const getTextColor = () => {
    return variant === 'default' ? 'text-card-foreground' : 'text-white';
  };

  const getSubtitleColor = () => {
    return variant === 'default' ? 'text-muted-foreground' : 'text-white/80';
  };

  return (
    <Card className={cn(
      "transition-smooth hover:shadow-card",
      getVariantStyles(),
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className={cn("text-sm font-medium", getTextColor())}>
          {title}
        </CardTitle>
        <div className={cn("p-1", variant === 'default' ? 'text-muted-foreground' : 'text-white/90')}>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold", getTextColor())}>
          {value}
        </div>
        {subtitle && (
          <p className={cn("text-xs mt-1", getSubtitleColor())}>
            {subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  );
};