import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props {
  data: any[];
  years: string[];
}

const TrendLineChart: React.FC<Props> = ({ data, years }) => {
  // Eco-friendly palette for years
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

  if (data.length === 0 || years.length === 0) {
    return (
      <div className="w-full h-[350px] bg-white p-8 rounded-3xl shadow-sm border border-eco-100 flex items-center justify-center text-gray-400">
        No data available
      </div>
    );
  }

  return (
    <div className="w-full h-[400px] bg-white p-6 rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-eco-100/50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800">Annual Performance</h3>
          <p className="text-sm text-gray-500">Yearly comparison with monthly details</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-eco-600 bg-eco-50 px-3 py-1 rounded-full">
           Year-over-Year
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            {years.map((year, index) => (
              <linearGradient key={`grad-${year}`} id={`color-${year}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colors[index % colors.length]} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={colors[index % colors.length]} stopOpacity={0}/>
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
          <XAxis 
            dataKey="month" 
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickMargin={10}
          />
          <YAxis 
            tick={{ fill: '#9ca3af', fontSize: 12 }} 
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              borderRadius: '12px', 
              border: 'none', 
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
            }}
            itemStyle={{ fontWeight: 600 }}
          />
          <Legend iconType="circle" verticalAlign="top" height={36} />
          
          {years.map((year, index) => (
            <Area 
              key={year}
              type="monotone" 
              dataKey={year} 
              name={year}
              stroke={colors[index % colors.length]} 
              strokeWidth={3}
              fillOpacity={1} 
              fill={`url(#color-${year})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrendLineChart;