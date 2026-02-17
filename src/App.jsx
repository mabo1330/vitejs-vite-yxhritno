import React, { useState, useMemo, useEffect } from 'react';
import { Plus, MapPin, Star, Image as ImageIcon, X, ChevronLeft, Trash2, Camera, Search, LayoutGrid, List as ListIcon } from 'lucide-react';

// --- Art Log App (Local Storage Version) ---
const ArtLogApp = () => {
  // --- データ管理 ---
  // 起動時にiPhoneの保存領域からデータを読み込む
  const [entries, setEntries] = useState(() => {
    try {
      const savedData = localStorage.getItem('art_log_entries_v2');
      return savedData ? JSON.parse(savedData) : [];
    } catch (e) {
      console.error("読み込みエラー", e);
      return [];
    }
  });

  const [view, setView] = useState('list'); 
  const [displayMode, setDisplayMode] = useState('grid');
  const [currentEntry, setCurrentEntry] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('All');
  const [formData, setFormData] = useState({ date: '', venue: '', artist: '', rating: 0, image: null, notes: '' });

  // --- 自動保存機能 (ここが重要！) ---
  // データが変更されるたびに、iPhoneの中に自動で保存します
  useEffect(() => {
    try {
      localStorage.setItem('art_log_entries_v2', JSON.stringify(entries));
    } catch (e) {
      console.error("保存エラー: 容量がいっぱいの可能性があります", e);
    }
  }, [entries]);

  // --- 計算ロジック ---
  const years = useMemo(() => {
    const uniqueYears = [...new Set(entries.map(e => (e.date ? e.date.split('-')[0] : 'Unknown')))];
    return ['All', ...uniqueYears.sort((a, b) => b - a)];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const matchesSearch = 
        (entry.artist && entry.artist.toLowerCase().includes(searchTerm.toLowerCase())) || 
        (entry.venue && entry.venue.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesYear = filterYear === 'All' || (entry.date && entry.date.startsWith(filterYear));
      return matchesSearch && matchesYear;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [entries, searchTerm, filterYear]);

  // --- アクション ---
  const handleAddNew = () => {
    setFormData({ date: new Date().toISOString().split('T')[0], venue: '', artist: '', rating: 0, image: null, notes: '' });
    setView('form');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          // 画像を少し小さくして容量を節約 (800px)
          const MAX_SIZE = 800; 
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; }
          } else {
            if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; }
          }
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          setFormData(prev => ({ ...prev, image: canvas.toDataURL('image/jpeg', 0.8) }));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setEntries([{ ...formData, id: Date.now() }, ...entries]);
    setView('list');
  };

  const handleDelete = (id) => {
    setEntries(entries.filter(e => e.id !== id));
    setView('list');
  };

  // --- コンポーネント ---
  const StarRating = ({ rating, setRating, interactive = false, size = "sm" }) => {
    const iconSize = size === "xs" ? 10 : (interactive ? 28 : 14);
    return (
      <div className="flex space-x-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button 
            key={star} 
            type="button" 
            disabled={!interactive} 
            onClick={() => interactive && setRating(star)} 
            className={`focus:outline-none ${interactive ? 'active:scale-90' : 'cursor-default'}`}
          >
            <Star size={iconSize} className={`${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'fill-transparent text-gray-300'}`} />
          </button>
        ))}
      </div>
    );
  };

  // --- メイン画面 ---
  if (view === 'list') return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24 relative selection:bg-fuchsia-100">
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-30 border-b border-gray-100 px-4 py-3 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 tracking-tight">ART LOG</h1>
          <button onClick={handleAddNew} className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white p-2.5 rounded-full shadow-md shadow-violet-200 active:scale-95 transition-all">
            <Plus size={20} />
          </button>
        </div>
        
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="検索..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full pl-9 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-violet-200 outline-none" 
            />
          </div>
          
          <div className="flex justify-between items-center">
            <div className="flex space-x-2 overflow-x-auto no-scrollbar py-1 mask-linear-fade">
              {years.map(y => (
                <button 
                  key={y} 
                  onClick={() => setFilterYear(y)} 
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shadow-sm whitespace-nowrap ${filterYear === y ? 'bg-gray-900 text-white' : 'bg-white text-gray-500 border border-gray-100'}`}
                >
                  {y}
                </button>
              ))}
            </div>
            <div className="flex bg-gray-100 p-1 rounded-lg shrink-0 ml-2">
              <button onClick={() => setDisplayMode('grid')} className={`p-1.5 rounded-md transition-all ${displayMode === 'grid' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400'}`}>
                <LayoutGrid size={16} />
              </button>
              <button onClick={() => setDisplayMode('list')} className={`p-1.5 rounded-md transition-all ${displayMode === 'list' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400'}`}>
                <ListIcon size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-4">
        {filteredEntries.length === 0 ? (
          <div className="py-20 text-center text-gray-400 text-sm">
            記録がありません
          </div>
        ) : (
          <div className={displayMode === 'grid' ? "grid grid-cols-2 gap-3" : "space-y-3"}>
            {filteredEntries.map(e => (
              <div 
                key={e.id} 
                onClick={() => { setCurrentEntry(e); setView('detail'); }} 
                className={`bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 active:scale-[0.98] transition-all cursor-pointer h-full flex flex-col ${displayMode === 'list' ? 'flex-row items-center p-3 h-auto' : ''}`}
              >
                <div className={`${displayMode === 'grid' ? 'aspect-square w-full' : 'w-16 h-16 rounded-lg'} bg-gray-100 flex items-center justify-center overflow-hidden shrink-0 relative`}>
                  {e.image ? (
                    <img src={e.image} className="w-full h-full object-cover" alt={e.artist} />
                  ) : (
                    <ImageIcon size={displayMode === 'grid' ? 24 : 18} className="text-gray-300" />
                  )}
                  {displayMode === 'grid' && e.date && (
                    <div className="absolute top-2 right-2 bg-black/40 backdrop-blur-[2px] px-1.5 py-0.5 rounded text-[10px] text-white font-medium">
                      {e.date.split('-').slice(1).join('/')}
                    </div>
                  )}
                </div>
                <div className={`${displayMode === 'grid' ? 'p-3 flex flex-col grow' : 'ml-3 flex-1 min-w-0'}`}>
                  {displayMode === 'list' && <div className="text-[10px] font-bold text-fuchsia-500 mb-0.5">{e.date}</div>}
                  <h3 className={`font-bold text-slate-800 leading-tight mb-1 truncate ${displayMode === 'grid' ? 'text-sm' : 'text-base'}`}>{e.artist}</h3>
                  <p className="text-[11px] text-gray-500 flex items-center mb-2 truncate">
                    <MapPin size={10} className="mr-1 text-violet-500 shrink-0" />
                    <span className="truncate">{e.venue}</span>
                  </p>
                  <div className="mt-auto flex items-center justify-between">
                    <StarRating rating={e.rating} size="xs" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // --- 入力画面 ---
  if (view === 'form') return (
    <div className="min-h-screen bg-white text-slate-900 pb-10">
      <header className="px-4 py-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
        <button onClick={() => setView('list')} className="p-2 hover:bg-gray-50 rounded-full text-slate-500"><X size={20} /></button>
        <h2 className="font-bold text-sm tracking-wide">NEW ENTRY</h2>
        <div className="w-9"></div>
      </header>
      <form onSubmit={handleSubmit} className="p-5 space-y-5 max-w-lg mx-auto">
        <div className="aspect-video bg-slate-50 rounded-xl border-2 border-dashed border-violet-100 flex flex-col items-center justify-center relative overflow-hidden group">
          {formData.image ? (
            <>
              <img src={formData.image} className="w-full h-full object-cover" alt="" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-xs font-bold bg-white/20 backdrop-blur px-3 py-1 rounded-full">画像を変更</span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center text-violet-300">
              <Camera size={28} className="mb-2" />
              <span className="text-[10px] font-bold tracking-widest">TAP TO UPLOAD</span>
            </div>
          )}
          <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
        </div>
        <div className="space-y-4">
          <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-3 bg-slate-50 rounded-lg text-sm font-medium outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all" />
          <input type="text" placeholder="Artist / Exhibition" required value={formData.artist} onChange={e => setFormData({...formData, artist: e.target.value})} className="w-full p-3 bg-slate-50 rounded-lg text-sm font-medium outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all" />
          <input type="text" placeholder="Venue" required value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} className="w-full p-3 bg-slate-50 rounded-lg text-sm font-medium outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all" />
          <div className="flex justify-center p-4 bg-slate-50 rounded-lg"><StarRating rating={formData.rating} setRating={r => setFormData({...formData, rating: r})} interactive={true} size="md" /></div>
          <textarea placeholder="Notes..." rows="4" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full p-3 bg-slate-50 rounded-lg text-sm font-medium outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all resize-none" />
        </div>
        <button type="submit" className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg active:scale-[0.98] transition-all text-sm tracking-wide">保存する</button>
      </form>
    </div>
  );

  // --- 詳細画面 ---
  if (view === 'detail' && currentEntry) return (
    <div className="min-h-screen bg-white text-slate-900 pb-10">
      <div className="relative w-full aspect-square bg-slate-100">
        {currentEntry.image ? <img src={currentEntry.image} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon size={48} /></div>}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-transparent pointer-events-none"></div>
        <button onClick={() => setView('list')} className="absolute top-4 left-4 bg-white/30 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/50 transition-all"><ChevronLeft size={24} /></button>
        <button onClick={() => { if(window.confirm('この記録を完全に削除しますか？')) { handleDelete(currentEntry.id); } }} className="absolute top-4 right-4 bg-white/30 backdrop-blur-md p-2 rounded-full text-white hover:bg-red-500/50 transition-all"><Trash2 size={20} /></button>
      </div>
      <div className="px-6 py-8 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold text-fuchsia-600 uppercase tracking-widest">{currentEntry.date}</div>
          <StarRating rating={currentEntry.rating} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2 leading-tight">{currentEntry.artist}</h2>
        <div className="flex items-center text-slate-500 mb-8 text-sm font-medium"><MapPin size={14} className="mr-1.5 text-violet-500" />{currentEntry.venue}</div>
        <div className="prose prose-slate prose-sm">
          <p className="text-slate-700 leading-7 whitespace-pre-wrap font-medium">{currentEntry.notes || 'No notes.'}</p>
        </div>
      </div>
    </div>
  );

  return null;
};

export default ArtLogApp;