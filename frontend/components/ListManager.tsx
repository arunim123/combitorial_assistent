import React, { useState } from 'react';
import type { Lists } from '../types';
import Pill from './Pill';
import { PlusIcon, TrashIcon, ChevronDownIcon } from './icons';

interface ListManagerProps {
  lists: Lists;
  setLists: React.Dispatch<React.SetStateAction<Lists>>;
  selectedItems: string[];
  onItemSelect: (item: string) => void;
}

interface ListItemProps {
  listName: string;
  items: string[];
  selectedItems: string[];
  onItemSelect: (item: string) => void;
  onAddItem: (listName: string, newItem: string) => void;
  onRemoveItem: (listName: string, itemToRemove: string) => void;
  onDeleteList: (listName: string) => void;
}

const ListItem: React.FC<ListItemProps> = ({ listName, items, selectedItems, onItemSelect, onAddItem, onRemoveItem, onDeleteList }) => {
  const [newItem, setNewItem] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.trim() && !items.includes(newItem.trim())) {
      onAddItem(listName, newItem.trim());
      setNewItem('');
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <h3 className="font-semibold text-slate-900">{listName}</h3>
        <div className="flex items-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteList(listName); }}
              className="text-slate-400 hover:text-red-500 transition-colors"
              aria-label={`Delete list ${listName}`}
            >
              <TrashIcon className="h-4 w-4" />
            </button>
            <ChevronDownIcon className={`h-5 w-5 text-slate-400 transition-transform ${isOpen ? '' : '-rotate-90'}`} />
        </div>
      </div>
      {isOpen && (
        <div className="mt-3">
          <div className="flex flex-wrap gap-2 mb-3">
            {items.map(item => (
              <Pill
                key={item}
                text={item}
                isSelected={selectedItems.includes(item)}
                onClick={() => onItemSelect(item)}
                onRemove={(e) => { e.stopPropagation(); onRemoveItem(listName, item); }}
                canRemove
              />
            ))}
          </div>
          <form onSubmit={handleAddItem} className="flex gap-2">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add new idea..."
              className="flex-grow bg-slate-100 border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button type="submit" className="bg-indigo-500 text-white p-2 rounded-md hover:bg-indigo-600 transition-colors flex-shrink-0">
              <PlusIcon className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const ListManager: React.FC<ListManagerProps> = ({ lists, setLists, selectedItems, onItemSelect }) => {
  const [newListName, setNewListName] = useState('');

  const handleAddList = (e: React.FormEvent) => {
    e.preventDefault();
    if (newListName.trim() && !lists[newListName.trim()]) {
      setLists(prev => ({ ...prev, [newListName.trim()]: [] }));
      setNewListName('');
    }
  };

  const handleAddItem = (listName: string, newItem: string) => {
    setLists(prev => ({
      ...prev,
      [listName]: [...prev[listName], newItem]
    }));
  };

  const handleRemoveItem = (listName: string, itemToRemove: string) => {
    setLists(prev => ({
      ...prev,
      [listName]: prev[listName].filter(item => item !== itemToRemove)
    }));
    onItemSelect(itemToRemove); // Deselect if removed
  };

  const handleDeleteList = (listName: string) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const {[listName]: _, ...remainingLists} = lists;
    setLists(remainingLists);
    // Deselect any items from the deleted list
    selectedItems.forEach(item => {
        if(lists[listName].includes(item)) {
            onItemSelect(item);
        }
    })
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Create New List</h2>
        <form onSubmit={handleAddList} className="flex gap-2">
          <input
            type="text"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            placeholder="New list name..."
            className="flex-grow bg-white border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button type="submit" className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors">
            Create
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {Object.entries(lists).map(([listName, items]) => (
          <ListItem
            key={listName}
            listName={listName}
            items={items}
            selectedItems={selectedItems}
            onItemSelect={onItemSelect}
            onAddItem={handleAddItem}
            onRemoveItem={handleRemoveItem}
            onDeleteList={handleDeleteList}
          />
        ))}
      </div>
    </div>
  );
};

export default ListManager;
