import React, { useEffect, useState } from 'react';
import { getItems, deleteItem } from '../services/storageService';
import { Item } from '../types';
import ItemCard from '../components/ItemCard';
import { AlertIcon, SearchIcon } from '../components/Icon';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [trigger, setTrigger] = useState(0);

  useEffect(() => {
    const allItems = getItems();
    // Sort by expiry date ascending (soonest first)
    const sorted = allItems.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
    setItems(sorted);
  }, [trigger]);

  const handleDelete = (id: string) => {
    deleteItem(id);
    setTrigger(prev => prev + 1);
  };

  // Filter items based on search query
  const displayedItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const expiringSoon = displayedItems.filter(i => {
    const days = Math.ceil((new Date(i.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days <= 7; 
  });

  const otherItems = displayedItems.filter(i => !expiringSoon.includes(i));

  return (
    <div className="pb-24">
      <header className="px-6 pt-10 pb-4 bg-white sticky top-0 z-10 border-b border-gray-50">
        <h1 className="text-2xl font-bold text-gray-800">你好老大 ！ 👋</h1>
        <p className="text-sm text-gray-500 mb-4">常妙怡的库存中共有 {items.length} 件物品。</p>
        
        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="搜索物品名称或分类..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-100 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-800 focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all outline-none placeholder-gray-400"
          />
          <div className="absolute left-3 top-2.5 text-gray-400">
            <SearchIcon className="w-5 h-5" />
          </div>
        </div>
      </header>

      <div className="px-4 mt-6">
        {displayedItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border-dashed border-2 border-gray-200">
            {searchQuery ? (
               <p className="text-gray-400">没有找到匹配 "{searchQuery}" 的物品</p>
            ) : (
              <>
                <p className="text-gray-400 mb-4">暂无物品</p>
                <Link to="/add" className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">添加第一个物品</Link>
              </>
            )}
          </div>
        ) : (
          <>
            {expiringSoon.length > 0 && (
              <>
                 <div className="flex items-center space-x-2 mb-4">
                  <AlertIcon className="w-5 h-5 text-orange-500" />
                  <h2 className="text-lg font-bold text-gray-800">
                    {searchQuery ? '符合搜索的临期物品' : '即将过期'}
                  </h2>
                </div>
                <div className="space-y-3 mb-8">
                  {expiringSoon.map(item => (
                    <ItemCard key={item.id} item={item} onDelete={handleDelete} />
                  ))}
                </div>
              </>
            )}

            {(expiringSoon.length === 0 && !searchQuery) && (
               <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl text-center text-sm mb-8">
                一切都很新鲜! 🌱
              </div>
            )}

            {otherItems.length > 0 && (
              <div className="">
                <h2 className="text-lg font-bold text-gray-800 mb-4">
                  {searchQuery ? '其他符合结果' : '其他物品'}
                </h2>
                <div className="space-y-3">
                  {otherItems.slice(0, searchQuery ? undefined : 5).map(item => (
                     <ItemCard key={item.id} item={item} onDelete={handleDelete} />
                  ))}
                </div>
                 {!searchQuery && items.filter(i => !items.slice(0, 5+expiringSoon.length).includes(i)).length > 0 && (
                    <div className="text-center mt-4">
                        <Link to="/categories" className="text-sm text-primary font-medium">查看全部分类</Link>
                    </div>
                 )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;