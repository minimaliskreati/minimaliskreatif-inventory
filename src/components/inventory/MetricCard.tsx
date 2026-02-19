import { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor: string;
}

export function MetricCard({ title, value, icon: Icon, iconColor }: MetricCardProps) {
  return (
    <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
            <p className="text-2xl font-bold font-mono text-gray-900">{value}</p>
          </div>
          <div
            className={cn(
              'p-3 rounded-lg',
              iconColor
            )}
          >
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </div>
    </Card>
  );
}
