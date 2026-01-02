import React from 'react';
import { Item } from '../types';
import { TrashIcon, CheckCircleIcon } from './Icon';

interface ItemCardProps {
  item: Item;
  onDelete: (id: string) => void;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ 
  item, 
  onDelete, 
  selectionMode = false, 
  isSelected = false,
  onToggleSelect 
}) => {
  const daysUntilExpiry = Math.ceil(
    (new Date(item.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  let statusColor = "text-gray-500";
  let statusBg = "bg-gray-100";
  
  if (daysUntilExpiry < 0) {
    statusColor = "text-red-600";
    statusBg = "bg-red-100";
  } else if (daysUntilExpiry <= 3) {
    statusColor = "text-orange-600";
    statusBg = "bg-orange-100";
  } else if (daysUntilExpiry <= 7) {
    statusColor = "text-yellow-600";
    statusBg = "bg-yellow-100";
  } else {
    statusColor = "text-emerald-600";
    statusBg = "bg-emerald-100";
  }

  const getExpiryText = (days: number) => {
    if (days < 0) return '已过期';
    if (days === 0) return '今天过期';
    return `还有 ${days} 天`;
  };

  const handleClick = (e: React.MouseEvent) => {
    if (selectionMode && onToggleSelect) {
      e.preventDefault();
      onToggleSelect(item.id);
    }
  };

  return (
    <div 
      onClick={handleClick}
      className={`bg-white rounded-xl shadow-sm border overflow-hidden flex flex-row h-24 relative mb-3 transition-all ${selectionMode ? 'active:scale-98 cursor-pointer' : ''} ${isSelected ? 'border-primary ring-1 ring-primary bg-green-50' : 'border-gray-100'}`}
    >
      <div className="w-24 h-full bg-gray-100 flex-shrink-0 relative">
        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        {selectionMode && (
          <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
             <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-primary border-primary' : 'bg-white border-gray-400'}`}>
                {isSelected && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" strokeWidth="3"/></svg>}
             </div>
          </div>
        )}
      </div>
      <div className="flex-1 p-3 flex flex-col justify-between">
        <div>
          <h3 className="font-semibold text-gray-800 text-sm leading-tight truncate">{item.name}</h3>
          <p className="text-xs text-gray-400 mt-1">{item.category}</p>
        </div>
        <div className="flex justify-between items-end">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${statusBg} ${statusColor}`}>
            {getExpiryText(daysUntilExpiry)}
          </span>
        </div>
      </div>
      
      {!selectionMode && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            if(confirm('确定要删除这个物品吗？')) onDelete(item.id);
          }}
          className="absolute top-2 right-2 text-gray-300 hover:text-red-500 p-1"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default ItemCard;