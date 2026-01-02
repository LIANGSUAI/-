import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CameraIcon } from '../components/Icon';
import { analyzeItemImage } from '../services/geminiService';
import { compressImage, saveItem, getCategories, addCategory } from '../services/storageService';
import { AppRoute } from '../types';

const AddItem: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [name, setName] = useState('');
  
  // Initialize with empty, will be populated by effect
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [category, setCategory] = useState('');
  
  const [expiryDate, setExpiryDate] = useState('');
  
  // New state for date calculation
  const [dateInputType, setDateInputType] = useState<'direct' | 'calculated'>('direct');
  const [productionDate, setProductionDate] = useState('');
  const [shelfLife, setShelfLife] = useState('');
  const [shelfLifeUnit, setShelfLifeUnit] = useState<'days' | 'months' | 'years'>('months');

  useEffect(() => {
    const cats = getCategories();
    setAvailableCategories(cats);
    setCategory(cats[0]); // Default to first available
  }, []);

  // Auto-calculate expiry date
  useEffect(() => {
    if (dateInputType === 'calculated' && productionDate && shelfLife) {
      const date = new Date(productionDate);
      const value = parseInt(shelfLife);
      
      if (!isNaN(value)) {
        if (shelfLifeUnit === 'days') date.setDate(date.getDate() + value);
        if (shelfLifeUnit === 'months') date.setMonth(date.getMonth() + value);
        if (shelfLifeUnit === 'years') date.setFullYear(date.getFullYear() + value);
        
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        setExpiryDate(`${yyyy}-${mm}-${dd}`);
      }
    }
  }, [dateInputType, productionDate, shelfLife, shelfLifeUnit]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const compressed = await compressImage(base64);
      setImagePreview(compressed);
      
      setIsAnalyzing(true);
      const result = await analyzeItemImage(compressed);
      setName(result.name);
      setCategory(result.category);
      setIsAnalyzing(false);
      
      // Default behavior: direct input, 7 days from now if not manually set
      if (!expiryDate) {
        const d = new Date();
        d.setDate(d.getDate() + 7);
        setExpiryDate(d.toISOString().split('T')[0]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name || !expiryDate || !imagePreview || !category) {
        alert("请填写所有信息");
        return;
    }

    // If user typed a category that doesn't exist, add it to custom list
    // The datalist allows typing new values
    if (!availableCategories.includes(category)) {
       addCategory(category);
    }

    saveItem({
        id: Date.now().toString(),
        name,
        category,
        expiryDate,
        image: imagePreview,
        addedDate: Date.now()
    });

    navigate(AppRoute.HOME);
  };

  return (
    <div className="pb-24 min-h-screen bg-gray-50">
      <header className="px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-lg font-bold">添加新物品</h1>
        <button onClick={() => navigate(AppRoute.HOME)} className="text-sm text-gray-500">取消</button>
      </header>

      <div className="p-6 max-w-md mx-auto">
        {/* Image Upload Area */}
        <div 
            onClick={() => fileInputRef.current?.click()}
            className={`relative w-full aspect-square bg-white rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-gray-300 overflow-hidden cursor-pointer shadow-sm ${!imagePreview ? 'hover:bg-gray-50' : ''}`}
        >
            {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
                <div className="text-center text-gray-400">
                    <CameraIcon className="w-10 h-10 mx-auto mb-2" />
                    <span className="text-sm font-medium">点击拍照识别</span>
                </div>
            )}
            <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
            />
            
            {isAnalyzing && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mb-2"></div>
                    <span className="text-sm font-medium">AI 识别中...</span>
                </div>
            )}
        </div>

        {/* Form Fields */}
        <div className="mt-6 space-y-5">
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">物品名称</label>
                <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：牛奶"
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">分类</label>
                <div className="relative">
                    <input
                        type="text"
                        list="category-list"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="选择或输入分类"
                        className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    />
                    <datalist id="category-list">
                        {availableCategories.map(c => <option key={c} value={c} />)}
                    </datalist>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-4">
              <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setDateInputType('direct')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${dateInputType === 'direct' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  直接输入过期日
                </button>
                <button 
                  onClick={() => setDateInputType('calculated')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${dateInputType === 'calculated' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  生产日期 + 保质期
                </button>
              </div>

              {dateInputType === 'direct' ? (
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">过期日期</label>
                  <input 
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              ) : (
                <div className="space-y-4 animate-fadeIn">
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">生产日期</label>
                      <input 
                          type="date"
                          value={productionDate}
                          onChange={(e) => setProductionDate(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                   </div>
                   <div className="flex space-x-2">
                      <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">保质期时长</label>
                        <input 
                            type="number"
                            value={shelfLife}
                            onChange={(e) => setShelfLife(e.target.value)}
                            placeholder="例如: 12"
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>
                      <div className="w-28">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">单位</label>
                        <select 
                            value={shelfLifeUnit}
                            onChange={(e) => setShelfLifeUnit(e.target.value as any)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                            <option value="days">天</option>
                            <option value="months">个月</option>
                            <option value="years">年</option>
                        </select>
                      </div>
                   </div>
                   <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
                     <span className="text-xs text-gray-400">计算结果:</span>
                     <span className={`text-sm font-bold ${expiryDate ? 'text-primary' : 'text-gray-300'}`}>
                       {expiryDate || '等待输入...'}
                     </span>
                   </div>
                </div>
              )}
            </div>

            <button 
                onClick={handleSave}
                disabled={isAnalyzing || !name || !expiryDate || !category}
                className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 active:scale-95 transition-transform disabled:opacity-50 disabled:shadow-none mt-4"
            >
                保存物品
            </button>
        </div>
      </div>
    </div>
  );
};

export default AddItem;