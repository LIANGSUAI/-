import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Item } from '../types';

interface CategoryChartProps {
  items: Item[];
}

const COLORS = [
  '#10b981', // primary (Emerald 500)
  '#3b82f6', // Blue 500
  '#f59e0b', // warning (Amber 500)
  '#ef4444', // danger (Red 500)
  '#a855f7', // Purple 500
  '#ec4899', // Pink 500
  '#6366f1', // Indigo 500
  '#84cc16', // Lime 500
  '#9ca3af', // Gray 400
];

const CategoryChart: React.FC<CategoryChartProps> = ({ items }) => {
  const data = useMemo(() => {
    const counts: { [key: string]: number } = {};
    items.forEach(item => {
      const cat = item.category || '未分类';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    return Object.keys(counts)
      .map(key => ({
        name: key,
        value: counts[key]
      }))
      .sort((a, b) => b.value - a.value); // Sort largest to smallest
  }, [items]);

  if (data.length === 0) return null;

  const totalItems = items.length;

  return (
    <div className="w-full h-48 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-row items-center justify-between mb-4">
      <div className="relative h-40 w-40 flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={65}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              cornerRadius={4}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ color: '#374151', fontSize: '12px', fontWeight: 'bold' }}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-gray-800">{totalItems}</span>
          <span className="text-[10px] text-gray-400">总物品</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex-1 pl-4 h-36 overflow-y-auto no-scrollbar">
         <div className="space-y-2">
            {data.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                        <span 
                            className="w-2.5 h-2.5 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="text-gray-600 truncate max-w-[80px]">{entry.name}</span>
                    </div>
                    <span className="font-bold text-gray-800">{entry.value}</span>
                </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default CategoryChart;