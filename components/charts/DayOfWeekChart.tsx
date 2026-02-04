import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChartData } from '../../types';

interface Props {
  data: ChartData[];
}

const DayOfWeekChart: React.FC<Props> = ({ data }) => {
  // Check if data exists
  const hasData = data.some(d => d.value > 0);

  if (!hasData) {
    return (
      <div className="w-full h-[300px] bg-white p-8 rounded-3xl shadow-sm border border-eco-100 flex items-center justify-center text-gray-400">
        No daily data available
      </div>
    );
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <div className="w-full h-[350px] bg-white p-6 rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-eco-100/50">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-800">Peak Usage Times</h3>
        <p className="text-sm text-gray-500">Printing volume by day of the week</p>
      </div>

      <ResponsiveContainer width="100%" height="80%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
          <XAxis 
            dataKey="name" 
            tickFormatter={(val) => val.substring(0, 3)} // Mon, Tue...
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            dy={10}
          />
          <YAxis 
            tick={{ fill: '#9ca3af', fontSize: 12 }} 
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val}
          />
          <Tooltip 
             cursor={{ fill: '#f0fdf4' }}
             formatter={(value: number) => [`${formatNumber(value)} Sheets`, 'Volume']}
             contentStyle={{ 
               backgroundColor: '#fff', 
               borderRadius: '12px', 
               border: 'none', 
               boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
             }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color || '#10b981'} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DayOfWeekChart;