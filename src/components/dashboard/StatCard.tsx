import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

const variantStyles = {
  default: {
    bg: 'bg-card',
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  success: {
    bg: 'bg-success-light',
    iconBg: 'bg-success/20',
    iconColor: 'text-success',
  },
  warning: {
    bg: 'bg-warning-light',
    iconBg: 'bg-warning/20',
    iconColor: 'text-warning',
  },
  danger: {
    bg: 'bg-danger-light',
    iconBg: 'bg-danger/20',
    iconColor: 'text-danger',
  },
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  const styles = variantStyles[variant];

  return (
    <div className={cn(
      'rounded-xl border border-border p-6 card-shadow transition-all duration-200 hover:card-shadow-lg',
      styles.bg
    )}>
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1">
              <span className={cn(
                'text-sm font-medium',
                trend.isPositive ? 'text-success' : 'text-danger'
              )}>
                {trend.isPositive ? '↓' : '↑'} {Math.abs(trend.value)}%
              </span>
              <span className="text-sm text-muted-foreground">vs last week</span>
            </div>
          )}
        </div>
        <div className={cn('rounded-xl p-3', styles.iconBg)}>
          <Icon className={cn('h-6 w-6', styles.iconColor)} />
        </div>
      </div>
    </div>
  );
}
