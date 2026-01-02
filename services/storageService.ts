import { Item, DEFAULT_CATEGORIES } from '../types';

const STORAGE_KEY = 'freshkeeper_items_v1';
const CATEGORY_STORAGE_KEY = 'freshkeeper_categories_v1';

export const getItems = (): Item[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load items", error);
    return [];
  }
};

export const saveItem = (item: Item): void => {
  const items = getItems();
  items.push(item);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    // If the item has a new category not in defaults or custom, add it? 
    // For now, we assume AddItem page handles category creation via addCategory if needed,
    // or just saves the string. The getCategories will merge unique ones anyway.
  } catch (e) {
    alert("存储空间已满！请删除一些旧物品。");
  }
};

export const deleteItem = (id: string): void => {
  const items = getItems().filter(i => i.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const deleteItems = (ids: string[]): void => {
  const items = getItems().filter(i => !ids.includes(i.id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

// --- Category Management ---

export const getCustomCategories = (): string[] => {
  try {
    const data = localStorage.getItem(CATEGORY_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    return [];
  }
};

export const getCategories = (): string[] => {
  const custom = getCustomCategories();
  // Merge defaults and custom, ensuring uniqueness
  return Array.from(new Set([...DEFAULT_CATEGORIES, ...custom]));
};

export const addCategory = (name: string): void => {
  const custom = getCustomCategories();
  if (!custom.includes(name) && !DEFAULT_CATEGORIES.includes(name)) {
    custom.push(name);
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(custom));
  }
};

export const updateCategory = (oldName: string, newName: string): void => {
  if (DEFAULT_CATEGORIES.includes(oldName)) return; // Cannot rename default

  const custom = getCustomCategories();
  const index = custom.indexOf(oldName);
  if (index !== -1) {
    custom[index] = newName;
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(custom));

    // Update all items belonging to this category
    const items = getItems();
    let changed = false;
    const updatedItems = items.map(item => {
      if (item.category === oldName) {
        changed = true;
        return { ...item, category: newName };
      }
      return item;
    });

    if (changed) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedItems));
    }
  }
};

export const deleteCategory = (name: string): void => {
  if (DEFAULT_CATEGORIES.includes(name)) return; // Cannot delete default

  const custom = getCustomCategories();
  const newCustom = custom.filter(c => c !== name);
  localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(newCustom));

  // Move items in this category to "其他" (Other)
  const items = getItems();
  let changed = false;
  const updatedItems = items.map(item => {
    if (item.category === name) {
      changed = true;
      return { ...item, category: "其他" };
    }
    return item;
  });

  if (changed) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedItems));
  }
};

export const compressImage = (base64: string, maxWidth = 600): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ratio = maxWidth / img.width;
      if (ratio >= 1) {
        resolve(base64); // No compression needed
        return;
      }
      
      canvas.width = maxWidth;
      canvas.height = img.height * ratio;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      } else {
        resolve(base64);
      }
    };
  });
};