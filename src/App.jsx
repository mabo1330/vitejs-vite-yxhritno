import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Calendar, MapPin, User, Star, Image as ImageIcon, X, ChevronLeft, Trash2, Camera, Search, LayoutGrid, List as ListIcon } from 'lucide-react';

const ArtLogApp = () => {
  // --- データの管理 ---
  const [entries, setEntries] = useState([
    { id: 1, date: '2025-10-15', venue: '森美術館', artist: 'ルイーズ・ブルジョワ展', rating: 5, image: null, notes: '圧倒的なスケール。蜘蛛の彫刻は必見。' },
    { id: 2, date: '2025-11-02', venue: 'SCAI THE BATHHOUSE', artist: '名和晃平', rating: 4, image: null, notes: 'PixCellシリーズの新作。光の屈折が美しい。' }
  ]);

  const [view, setView] = useState('list'); // 'list', 'form', 'detail'
  const [displayMode, setDisplayMode] = useState('grid');
  const [currentEntry, setCurrentEntry] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('All');

  const [formData, setFormData] = useState({ date: '', venue: '', artist: '', rating: 0, image: null, notes: '' });

  // --- 検索とフィルターのロジック ---
  const years = useMemo(() => {
    const uniqueYears = [...new Set(entries.map(e => e.date.split('-')[0]))];
    return ['All', ...uniqueYears.sort((a, b) => b - a)];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const matchesSearch = 
        entry.artist.toLowerCase().includes(searchTerm.toLowerCase()) || 
        entry.venue.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesYear = filterYear === 'All' || entry.date.startsWith(filterYear);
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
      reader.onloadend = () => setFormData({ ...formData, image: reader.result });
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
  const StarRating = ({ rating, setRating, interactive = false, size = "md" }) => {
    const iconSize = size === "sm" ? 14 : (interactive ? 28 : 18);
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button 
            key={star} 
            type="button" 
            disabled={!interactive} 
            onClick={() => interactive && setRating(star)} 
            className="focus:outline-none transition-transform active:scale-90"
          >
            <Star size={iconSize} className={`${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'fill-transparent text-gray-300'}`} />
          </button>
        ))}
      </div>
    );
  };

  // --- メイン画面 ---
  if (view === 'list') return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative pb-20">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-gray-100 px-5 py-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 tracking-tight">ART LOG</h1>
          <button onClick={handleAddNew} className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white p-3 rounded-full shadow-lg hover:scale-105 transition-all"><Plus size={24} /></button>
        </div>
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="アーティスト名や美術館名で検索..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-violet-200 outline-none" 
            />
          </div>
          <div className="flex justify-between items-center">
            <div className="flex space-x-2 overflow-x-auto no-scrollbar py-1">
              {years.map(y => (
                <button 
                  key={y} 
                  onClick={() => setFilterYear(y)} 
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${filterYear === y ? 'bg-gray-900 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'}`}
                >
                  {y}
                </button>
              ))}
            </div>
            <div className="flex bg-gray-100 p-1 rounded-lg shrink-0">
              <button onClick={() => setDisplayMode('grid')} className={`p-1.5 rounded-md transition-all ${displayMode === 'grid' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400'}`}><LayoutGrid size={18} /></button>
              <button onClick={() => setDisplayMode('compact')} className={`p-1.5 rounded-md transition-all ${displayMode === 'compact' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400'}`}><ListIcon size={18} /></button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-5 flex-1 overflow-y-auto">
        {filteredEntries.length === 0 ? (
          <div className="py-20 text-center text-gray-400 font-medium">記録が見つかりません</div>
        ) : (
          <div className={displayMode === 'grid' ? "grid gap-6 grid-cols-1" : "space-y-4"}>
            {filteredEntries.map(e => (
              <div 
                key={e.id} 
                onClick={() => { setCurrentEntry(e); setView('detail'); }} 
                className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer ${displayMode === 'compact' ? 'flex items-center p-3' : ''}`}
              >
                <div className={`${displayMode === 'grid' ? 'aspect-video' : 'w-16 h-16 rounded-xl'} bg-gray-100 flex items-center justify-center overflow-hidden shrink-0`}>
                  {e.image ? <img src={e.image} className="w-full h-full object-cover" alt="" /> : <ImageIcon size={displayMode === 'grid' ? 32 : 20} className="text-gray-300" />}
                </div>
                <div className={`${displayMode === 'grid' ? 'p-5' : 'ml-4 flex-1'}`}>
                  <div className="text-[10px] font-bold text-fuchsia-500 mb-1 uppercase tracking-wider">{e.date}</div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight truncate">{e.artist}</h3>
                  <p className="text-xs text-gray-500 flex items-center mt-1 mb-3"><MapPin size={12} className="mr-1 text-violet-500" />{e.venue}</p>
                  <StarRating rating={e.rating} size="sm" />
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
    <div className="min-h-screen bg-white">
      <header className="px-4 py-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
        <button onClick={() => setView('list')} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        <h2 className="font-bold text-slate-800">新しい記録</h2>
        <div className="w-10"></div>
      </header>
      <form onSubmit={handleSubmit} className="p-6 space-y-6 max-w-lg mx-auto">
        <div className="aspect-video bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center relative overflow-hidden group hover:border-violet-300 transition-colors">
          {formData.image ? <img src={formData.image} className="w-full h-full object-cover" alt="" /> : <><Camera size={32} className="text-gray-400 mb-2" /> <span className="text-xs text-gray-400 font-bold">写真をタップして追加</span></>}
          <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Date</label>
            <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-4 bg-gray-50 rounded-xl outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all font-medium" />
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Artist / Exhibition</label>
            <input type="text" placeholder="例: ルイーズ・ブルジョワ展" required value={formData.artist} onChange={e => setFormData({...formData, artist: e.target.value})} className="w-full p-4 bg-gray-50 rounded-xl outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all font-medium" />
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Venue</label>
            <input type="text" placeholder="例: 森美術館" required value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} className="w-full p-4 bg-gray-50 rounded-xl outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all font-medium" />
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Rating</label>
            <div className="flex justify-center p-5 bg-gray-50 rounded-xl border border-transparent">
              <StarRating rating={formData.rating} setRating={r => setFormData({...formData, rating: r})} interactive={true} />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Notes</label>
            <textarea placeholder="感想やメモ..." rows="4" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full p-4 bg-gray-50 rounded-xl outline-none border border-transparent focus:bg-white focus:border-violet-100 transition-all resize-none font-medium" />
          </div>
        </div>
        <button type="submit" className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold py-5 rounded-2xl shadow-lg shadow-violet-100 active:scale-[0.98] transition-all">保存する</button>
      </form>
    </div>
  );

  // --- 詳細画面 ---
  if (view === 'detail' && currentEntry) return (
    <div className="min-h-screen bg-white pb-10">
      <div className="relative h-[45vh] bg-gray-100">
        {currentEntry.image ? <img src={currentEntry.image} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon size={48} /></div>}
        <button onClick={() => setView('list')} className="absolute top-6 left-6 bg-white/60 backdrop-blur-md p-2.5 rounded-full shadow-sm hover:bg-white transition-all"><ChevronLeft size={24} /></button>
      </div>
      <div className="px-6 -mt-10 relative z-10 max-w-lg mx-auto">
        <div className="bg-white rounded-[2rem] p-8 shadow-2xl shadow-slate-200/50 border border-gray-50">
          <div className="text-xs font-bold text-fuchsia-600 mb-2 uppercase tracking-tighter">{currentEntry.date}</div>
          <h2 className="text-3xl font-bold text-slate-900 mb-3 leading-tight tracking-tight">{currentEntry.artist}</h2>
          <div className="flex items-center text-slate-500 mb-8 font-medium"><MapPin size={16} className="mr-2 text-violet-500" />{currentEntry.venue}</div>
          <div className="flex justify-between items-center py-5 border-y border-gray-50 mb-8">
            <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">My Rating</span>
            <StarRating rating={currentEntry.rating} />
          </div>
          <div className="prose prose-slate">
            <h4 className="text-[10px] font-bold text-violet-500 uppercase tracking-widest mb-4">Gallery Notes</h4>
            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">{currentEntry.notes || 'メモはありません。'}</p>
          </div>
          <button 
            onClick={() => { if(window.confirm('この記録を削除しますか？')) { handleDelete(currentEntry.id); } }} 
            className="mt-12 text-slate-300 hover:text-red-500 flex items-center text-[10px] font-bold uppercase tracking-widest transition-colors"
          >
            <Trash2 size={14} className="mr-1.5" /> 記録を削除
          </button>
        </div>
      </div>
    </div>
  );

  return null;
};

export default ArtLogApp;
