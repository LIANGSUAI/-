import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Item } from '../types';

interface CategoryChartProps {
  items: Item[];
}

const COLORS = [
  '#10b981', // emerald-500
  '#34d399', // emerald-400
  '#f59e0b', // amber-500
  '#3b82f6', // blue-500
  '#8b5cf6', // violet-500
  '#ef4444', // red-500
  '#ec4899', // pink-500
  '#6366f1', // indigo-500
  '#14b8a6', // teal-500
  '#94a3b8', // slate-400 (others)
];

const CategoryChart: React.FC<CategoryChartProps> = ({ items }) => {
  // Aggregate data
  const dataMap = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const data = Object.keys(dataMap)
    .map(key => ({ name: key, value: dataMap[key] }))
    .sort((a, b) => b.value - a.value); // Sort desc

  if (data.length === 0) return null;

  return (
    <div className="w-full h-64 relative bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2 absolute top-4 left-4 z-10">库存分布</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="55%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
                borderRadius: '12px', 
                border: 'none', 
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                fontSize: '12px'
            }} 
            formatter={(value: number, name: string) => [`${value} 件`, name]}
          />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Center Label */}
      <div className="absolute top-[55%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-1">
        <div className="text-2xl font-bold text-gray-800">{items.length}</div>
        <div className="text-[10px] text-gray-400 font-medium">物品总数</div>
      </div>
    </div>
  );
};

export default CategoryChart;