import React, { useEffect, useState } from 'react';
import { getItems, deleteItem, deleteItems, getCategories, getCustomCategories, addCategory, updateCategory, deleteCategory } from '../services/storageService';
import { Item, DEFAULT_CATEGORIES } from '../types';
import ItemCard from '../components/ItemCard';
import { SettingsIcon, ListIcon, PlusIcon, TrashIcon, EditIcon, ChartPieIcon } from '../components/Icon';
import CategoryChart from '../components/CategoryChart';

const Categories: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("全部");
  const [trigger, setTrigger] = useState(0);

  // UI State
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());
  const [showChart, setShowChart] = useState(false);

  // Category Management Modal State
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<{old: string, new: string} | null>(null);

  useEffect(() => {
    const loadedItems = getItems();
    setItems(loadedItems);
    
    // Fetch latest categories
    const cats = getCategories();
    setAllCategories(cats);
    setCustomCategories(getCustomCategories());
  }, [trigger, isManageModalOpen]);

  // --- Item Operations ---

  const handleDelete = (id: string) => {
    deleteItem(id);
    setTrigger(prev => prev + 1);
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedItemIds(new Set());
  };

  const toggleItemSelection = (id: string) => {
    const newSet = new Set(selectedItemIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedItemIds(newSet);
  };

  const handleBatchDelete = () => {
    if (selectedItemIds.size === 0) return;
    if (confirm(`确定要删除选中的 ${selectedItemIds.size} 个物品吗?`)) {
      deleteItems(Array.from(selectedItemIds));
      setTrigger(prev => prev + 1);
      setIsSelectionMode(false);
      setSelectedItemIds(new Set());
    }
  };

  // --- Category Management Operations ---

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategory(newCategoryName.trim());
      setNewCategoryName("");
      // Update local state immediately
      setCustomCategories(getCustomCategories());
    }
  };

  const handleStartEditCategory = (cat: string) => {
    setEditingCategory({ old: cat, new: cat });
  };

  const handleSaveEditCategory = () => {
    if (editingCategory && editingCategory.new.trim()) {
      updateCategory(editingCategory.old, editingCategory.new.trim());
      setEditingCategory(null);
      setCustomCategories(getCustomCategories());
      setTrigger(prev => prev + 1); // Items might have changed categories
    }
  };

  const handleDeleteCategory = (cat: string) => {
    if (confirm(`删除分类 "${cat}" 将会把该分类下的所有物品移动到 "其他"。确定吗？`)) {
      deleteCategory(cat);
      setCustomCategories(getCustomCategories());
      setTrigger(prev => prev + 1);
      if (activeCategory === cat) setActiveCategory("全部");
    }
  };

  // Filtering
  const filteredItems = activeCategory === "全部" 
    ? items 
    : items.filter(i => i.category === activeCategory);

  return (
    <div className="pb-24 bg-gray-50 min-h-screen relative">
       <header className="px-6 pt-10 pb-2 bg-white sticky top-0 z-20 flex justify-between items-center shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">
            {isSelectionMode ? `已选择 ${selectedItemIds.size} 项` : "分类浏览"}
        </h1>
        <div className="flex space-x-2">
            {!isSelectionMode && items.length > 0 && (
                <button 
                    onClick={() => setShowChart(!showChart)} 
                    className={`p-2 rounded-full transition-colors ${showChart ? 'bg-emerald-100 text-emerald-600' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                    <ChartPieIcon className="w-5 h-5" />
                </button>
            )}
            <button 
                onClick={toggleSelectionMode} 
                className={`p-2 rounded-full transition-colors ${isSelectionMode ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-100'}`}
            >
                <ListIcon className="w-5 h-5" />
            </button>
            {!isSelectionMode && (
                <button 
                    onClick={() => setIsManageModalOpen(true)} 
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <SettingsIcon className="w-5 h-5" />
                </button>
            )}
        </div>
      </header>

      {/* Horizontal Scrollable Tabs */}
      <div className="sticky top-[72px] z-10 bg-white/95 backdrop-blur-sm border-b border-gray-100 py-3">
        <div className="flex overflow-x-auto px-4 space-x-2 no-scrollbar">
            <button
                onClick={() => setActiveCategory("全部")}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeCategory === "全部" ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
                全部
            </button>
            {allCategories.map(cat => (
                <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                    {cat}
                </button>
            ))}
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Chart Section */}
        {showChart && items.length > 0 && (
            <div className="animate-fadeIn">
                <CategoryChart items={items} />
            </div>
        )}

        {/* List Section */}
        {filteredItems.length > 0 ? (
            filteredItems.map(item => (
                <ItemCard 
                    key={item.id} 
                    item={item} 
                    onDelete={handleDelete}
                    selectionMode={isSelectionMode}
                    isSelected={selectedItemIds.has(item.id)}
                    onToggleSelect={toggleItemSelection}
                />
            ))
        ) : (
            <div className="text-center py-20 text-gray-400">
                <p>暂无 {activeCategory === "全部" ? "" : activeCategory} 物品</p>
            </div>
        )}
      </div>

      {/* Floating Batch Delete Button */}
      {isSelectionMode && selectedItemIds.size > 0 && (
          <div className="fixed bottom-20 left-0 right-0 px-6 flex justify-center z-30 animate-bounce-in">
              <button 
                  onClick={handleBatchDelete}
                  className="bg-red-500 text-white shadow-lg shadow-red-500/30 px-6 py-3 rounded-full font-bold flex items-center space-x-2"
              >
                  <TrashIcon className="w-5 h-5" />
                  <span>删除 {selectedItemIds.size} 项</span>
              </button>
          </div>
      )}

      {/* Category Management Modal */}
      {isManageModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
              <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
                  <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-lg">管理分类</h3>
                      <button onClick={() => setIsManageModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                          关闭
                      </button>
                  </div>
                  
                  <div className="p-4 overflow-y-auto flex-1">
                      <div className="mb-6">
                          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">添加新分类</label>
                          <div className="flex space-x-2">
                              <input 
                                  type="text" 
                                  value={newCategoryName}
                                  onChange={(e) => setNewCategoryName(e.target.value)}
                                  placeholder="输入名称..." 
                                  className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                              />
                              <button 
                                onClick={handleAddCategory}
                                disabled={!newCategoryName.trim()}
                                className="bg-primary text-white px-4 py-2 rounded-lg disabled:opacity-50"
                              >
                                  <PlusIcon className="w-5 h-5" />
                              </button>
                          </div>
                      </div>

                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">自定义分类</label>
                          {customCategories.length === 0 ? (
                              <p className="text-sm text-gray-400 italic">暂无自定义分类</p>
                          ) : (
                              <div className="space-y-2">
                                  {customCategories.map(cat => (
                                      <div key={cat} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg group">
                                          {editingCategory?.old === cat ? (
                                              <div className="flex-1 flex items-center space-x-2">
                                                  <input 
                                                      autoFocus
                                                      className="flex-1 bg-white border rounded px-2 py-1 text-sm outline-none"
                                                      value={editingCategory.new}
                                                      onChange={(e) => setEditingCategory({...editingCategory, new: e.target.value})}
                                                  />
                                                  <button onClick={handleSaveEditCategory} className="text-primary text-xs font-bold">保存</button>
                                              </div>
                                          ) : (
                                              <>
                                                  <span className="font-medium text-gray-700">{cat}</span>
                                                  <div className="flex space-x-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                                      <button onClick={() => handleStartEditCategory(cat)} className="text-gray-400 hover:text-primary">
                                                          <EditIcon className="w-4 h-4" />
                                                      </button>
                                                      <button onClick={() => handleDeleteCategory(cat)} className="text-gray-400 hover:text-red-500">
                                                          <TrashIcon className="w-4 h-4" />
                                                      </button>
                                                  </div>
                                              </>
                                          )}
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>

                      <div className="mt-6">
                          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">默认分类 (不可编辑)</label>
                          <div className="flex flex-wrap gap-2">
                              {DEFAULT_CATEGORIES.map(cat => (
                                  <span key={cat} className="bg-gray-100 text-gray-500 text-xs px-3 py-1.5 rounded-full border border-gray-200">
                                      {cat}
                                  </span>
                              ))}
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Categories;