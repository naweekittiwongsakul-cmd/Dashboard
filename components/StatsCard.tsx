import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  colorClass?: string; // Optional override, though we default to a nice design
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend }) => {
  return (
    <div className="group relative overflow-hidden bg-white p-6 rounded-3xl border border-eco-100/50 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.1)] transition-all duration-300">
      
      {/* Decorative background blob */}
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-eco-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500 ease-out" />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">{title}</p>
          <h3 className="text-4xl font-bold text-gray-800 tracking-tight">{value}</h3>
          
          {trend && (
            <div className="mt-3 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-eco-500" />
              <p className="text-xs text-gray-500 font-medium">{trend}</p>
            </div>
          )}
        </div>
        
        <div className="p-3 bg-gradient-to-br from-eco-50 to-eco-100 rounded-2xl group-hover:from-eco-100 group-hover:to-eco-200 transition-colors">
          <Icon className="w-6 h-6 text-eco-600" />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;