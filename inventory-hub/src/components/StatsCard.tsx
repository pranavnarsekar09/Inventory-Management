import type { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  variant?: 'default' | 'warning' | 'destructive' | 'success';
}

const variantStyles = {
  default: 'border-border',
  warning: 'border-warning/40 bg-warning/5',
  destructive: 'border-destructive/40 bg-destructive/5',
  success: 'border-success/40 bg-success/5',
};

const iconVariants = {
  default: 'text-primary',
  warning: 'text-warning',
  destructive: 'text-destructive',
  success: 'text-success',
};

export function StatsCard({ title, value, icon, variant = 'default' }: StatsCardProps) {
  return (
    <div className={`border bg-card p-5 ${variantStyles[variant]}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{title}</span>
        <span className={iconVariants[variant]}>{icon}</span>
      </div>
      <p className="text-3xl font-heading font-bold text-foreground">{value}</p>
    </div>
  );
}
