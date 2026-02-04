import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChartData } from '../../types';

interface Props {
  data: ChartData[];
}

const DepartmentBarChart: React.FC<Props> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="w-full h-[400px] bg-white p-8 rounded-3xl shadow-sm border border-eco-100 flex items-center justify-center text-gray-400">
        No department data available
      </div>
    );
  }

  // Modern Eco Palette
  const colors = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#059669', '#047857'];

  return (
    <div className="w-full h-[500px] bg-white p-6 rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-eco-100/50">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800">Top Departments</h3>
        <p className="text-sm text-gray-500">Highest paper consumption by team</p>
      </div>

      <ResponsiveContainer width="100%" height="85%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            interval={0} 
            tick={{ fill: '#6b7280', fontSize: 11, fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
            dy={10}
          />
          <YAxis 
            tick={{ fill: '#9ca3af', fontSize: 12 }} 
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
             cursor={{ fill: '#f0fdf4' }}
             contentStyle={{ 
               backgroundColor: '#fff', 
               borderRadius: '12px', 
               border: 'none', 
               boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
             }}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} animationDuration={1000}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DepartmentBarChart;