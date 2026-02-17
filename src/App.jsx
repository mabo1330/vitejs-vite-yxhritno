import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Calendar, MapPin, User, Star, Image as ImageIcon, X, ChevronLeft, Trash2, Camera, Search, LayoutGrid, List as ListIcon } from 'lucide-react';

const ArtLogApp = () => {
  // --- Tailwind & Font Injection ---
  // デザインツールを自動で読み込むための魔法のコード
  useEffect(() => {
    // Tailwind CDN
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
    // Google Fonts
    if (!document.getElementById('google-fonts')) {
      const link = document.createElement('link');
      link.id = 'google-fonts';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Noto+Sans+JP:wght@300;400;700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // --- State Management ---
  const [entries, setEntries] = useState([
    {
      id: 1,
      date: '2025-10-15',
      venue: '森美術館',
      artist: 'ルイーズ・ブルジョワ展',
      rating: 5,
      image: null,
      notes: '圧倒的なスケールと心理描写。蜘蛛の彫刻の実物は想像以上の迫力だった。'
    },
    {
      id: 2,
      date: '2025-11-02',
      venue: 'SCAI THE BATHHOUSE',
      artist: '名和晃平',
      rating: 4,
      image: null,
      notes: 'PixCellシリーズの新作。光の屈折が美しい。空間との調和が素晴らしい。'
    },
    {
      id: 3,
      date: '2024-05-20',
      venue: '国立新美術館',
      artist: 'テート美術館展',
      rating: 4,
      image: null,
      notes: '光の表現に焦点を当てた展示構成が興味深い。'
    }
  ]);

  const [view, setView] = useState('list');
  const [displayMode, setDisplayMode] = useState('grid');
  const [currentEntry, setCurrentEntry] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('All');

  const [formData, setFormData] = useState({
    date: '',
    venue: '',
    artist: '',
    rating: 0,
    image: null,
    notes: ''
  });

  // --- Derived State ---
  const years = useMemo(() => {
    const uniqueYears = [...new Set(entries.map(e => e.date.split('-')[0]))];
    return ['All', ...uniqueYears.sort((a, b) => b - a)];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const matchesSearch = 
        entry.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (entry.notes && entry.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesYear = filterYear === 'All' || entry.date.startsWith(filterYear);
      return matchesSearch && matchesYear;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [entries, searchTerm, filterYear]);

  // --- Handlers ---
  const handleAddNew = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      venue: '',
      artist: '',
      rating: 0,
      image: null,
      notes: ''
    });
    setView('form');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newEntry = { ...formData, id: Date.now() };
    setEntries([newEntry, ...entries]);
    setView('list');
  };

  const handleViewDetail = (entry) => {
    setCurrentEntry(entry);
    setView('detail');
  };

  const handleDelete = (id) => {
    setEntries(entries.filter(e => e.id !== id));
    setView('list');
  };

  // --- Components ---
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
            className={`focus:outline-none transition-transform ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
          >
            <Star
              size={iconSize}
              className={`${
                star <= rating 
                  ? 'fill-yellow-400 text-yellow-400 drop-shadow-sm' 
                  : 'fill-transparent text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  const BackgroundGradient = () => (
    <div className="fixed inset-0 pointer-events-none z-0">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-200 rounded-full blur-[100px] opacity-30 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-200 rounded-full blur-[100px] opacity-30 animate-pulse" style={{animationDelay: '1s'}}></div>
    </div>
  );

  // --- Views ---
  const MainView = () => (
    <div className="min-h-screen bg-slate-50 flex flex-col relative overflow-hidden" style={{ fontFamily: '"Inter", "Noto Sans JP", sans-serif' }}>
      <BackgroundGradient />
      
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-gray-100/50 shadow-sm">
        <div className="px-5 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 tracking-tight">ART LOG</h1>
          </div>
          <button 
            onClick={handleAddNew}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all active:scale-95"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </div>

        <div className="px-5 pb-4 space-y-4">
          <div className="relative group">
            <Search className="absolute left-3 top-2.5 text-gray-400 group-focus-within:text-violet-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search artist, venue..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/60 border border-gray-200/60 rounded-xl text-sm focus:ring-2 focus:ring-violet-200 focus:border-violet-300 outline-none transition-all shadow-sm"
            />
          </div>
          
          <div className="flex justify-between items-center">
            <div className="flex space-x-2 overflow-x-auto no-scrollbar py-1">
              {years.map(year => (
                <button
                  key={year}
                  onClick={() => setFilterYear(year)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-sm ${
                    filterYear === year 
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-violet-200' 
                      : 'bg-white text-slate-600 border border-gray-100 hover:bg-white hover:text-violet-600 hover:border-violet-100'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>

            <div className="flex bg-white/60 p-1 rounded-xl ml-2 shrink-0 border border-gray-100/50 shadow-sm">
              <button
                onClick={() => setDisplayMode('grid')}
                className={`p-2 rounded-lg transition-all ${displayMode === 'grid' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setDisplayMode('compact')}
                className={`p-2 rounded-lg transition-all ${displayMode === 'compact' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <ListIcon size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 p-5 pb-24 overflow-y-auto z-10">
        {filteredEntries.length === 0 ? (
          <div className="py-20 text-center text-gray-400">
            <p>条件に一致する記録がありません。</p>
          </div>
        ) : (
          <>
            {displayMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredEntries.map((entry) => (
                  <div 
                    key={entry.id} 
                    onClick={() => handleViewDetail(entry)}
                    className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-violet-100/50 transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                  >
                    <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                      {entry.image ? (
                        <img src={entry.image} alt={entry.artist} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 bg-slate-50">
                          <ImageIcon size={32} strokeWidth={1.5} />
                        </div>
                      )}
                      <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 shadow-sm">
                        {entry.date}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-violet-700 transition-colors">{entry.artist}</h3>
                      <div className="flex items-center text-slate-500 text-sm mt-1.5 mb-3">
                        <MapPin size={14} className="mr-1.5 text-fuchsia-500" />
                        <span className="line-clamp-1 font-medium">{entry.venue}</span>
                      </div>
                      <div className="flex items-center justify-between">
                         <StarRating rating={entry.rating} size="sm" />
                         <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Details</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {displayMode === 'compact' && (
              <div className="space-y-4">
                {filteredEntries.map((entry) => (
                  <div 
                    key={entry.id} 
                    onClick={() => handleViewDetail(entry)}
                    className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-violet-100 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center space-x-4 overflow-hidden">
                      <div className="h-16 w-16 rounded-xl bg-slate-100 shrink-0 overflow-hidden flex items-center justify-center shadow-inner relative">
                         {entry.image ? (
                            <img src={entry.image} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <ImageIcon size={20} className="text-slate-300" />
                          )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-fuchsia-500 mb-0.5">{entry.date}</div>
                        <h3 className="text-base font-bold text-slate-800 truncate group-hover:text-violet-700 transition-colors">{entry.artist}</h3>
                        <div className="text-xs font-medium text-slate-500 truncate">{entry.venue}</div>
                      </div>
                    </div>
                    <div className="pl-3 shrink-0">
                       <StarRating rating={entry.rating} size="sm" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  const FormView = () => (
    <div className="min-h-screen bg-slate-50 pb-20 relative" style={{ fontFamily: '"Inter", "Noto Sans JP", sans-serif' }}>
      <BackgroundGradient />
      <header className="bg-white/80 backdrop-blur-md px-4 py-4 flex items-center justify-between border-b border-gray-100 sticky top-0 z-10">
        <button onClick={() => setView('list')} className="text-slate-500 hover:text-slate-900 bg-slate-100 p-2 rounded-full transition-colors">
          <X size={20} />
        </button>
        <h2 className="text-lg font-bold text-slate-800">New Entry</h2>
        <div className="w-9"></div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 space-y-8 relative z-10">
        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-700">展示画像</label>
          <div className="relative aspect-video w-full rounded-2xl border-2 border-dashed border-violet-200 bg-white/50 hover:bg-white hover:border-violet-400 transition-all flex flex-col items-center justify-center overflow-hidden group shadow-sm">
            {formData.image ? (
              <>
                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-violet-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <span className="text-white text-sm font-bold bg-white/20 backdrop-blur px-3 py-1 rounded-full">画像を変更</span>
                </div>
              </>
            ) : (
              <div className="text-center p-4">
                <div className="bg-violet-50 p-3 rounded-full inline-block mb-3">
                  <Camera size={24} className="text-violet-500" />
                </div>
                <p className="text-sm font-medium text-slate-500">写真をタップして追加</p>
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">日付</label>
            <div className="relative group">
              <input type="date" required value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-200 focus:border-violet-400 outline-none transition-all font-medium text-slate-700" />
              <Calendar className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-violet-500 transition-colors" size={18} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">アーティスト / 展示名</label>
            <div className="relative group">
              <input type="text" required placeholder="例: 草間彌生、印象派展など" value={formData.artist} onChange={(e) => setFormData({...formData, artist: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-200 focus:border-violet-400 outline-none transition-all font-medium text-slate-700" />
              <User className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-violet-500 transition-colors" size={18} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">ギャラリー / 美術館</label>
            <div className="relative group">
              <input type="text" required placeholder="例: 東京都現代美術館" value={formData.venue} onChange={(e) => setFormData({...formData, venue: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-200 focus:border-violet-400 outline-none transition-all font-medium text-slate-700" />
              <MapPin className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-violet-500 transition-colors" size={18} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">評価</label>
            <div className="flex justify-center bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <StarRating rating={formData.rating} setRating={(r) => setFormData({...formData, rating: r})} interactive={true} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">メモ (感想など)</label>
            <textarea rows="4" placeholder="心に残った作品や感想..." value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full p-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-200 focus:border-violet-400 outline-none transition-all resize-none font-medium text-slate-700" />
          </div>
        </div>

        <button type="submit" className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-violet-200 hover:shadow-violet-300 hover:scale-[1.01] transition-all active:scale-[0.98]">
          保存する
        </button>
      </form>
    </div>
  );

  const DetailView = () => {
    if (!currentEntry) return null;
    return (
      <div className="min-h-screen bg-white pb-10" style={{ fontFamily: '"Inter", "Noto Sans JP", sans-serif' }}>
        <div className="relative w-full h-[55vh] bg-slate-100 group">
           {currentEntry.image ? (
            <img src={currentEntry.image} alt={currentEntry.artist} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
              <ImageIcon size={48} strokeWidth={1} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/10 opacity-60"></div>
          <button onClick={() => setView('list')} className="absolute top-6 left-6 bg-white/20 backdrop-blur-md p-2.5 rounded-full text-white border border-white/30 hover:bg-white/40 transition-colors">
            <ChevronLeft size={24} />
          </button>
        </div>
        <div className="px-6 -mt-12 relative z-10">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-xl min-h-[50vh] border border-white/50">
            <div className="flex justify-between items-start mb-6">
               <div className="text-sm font-bold text-fuchsia-600 bg-fuchsia-50 px-4 py-1.5 rounded-full inline-block shadow-sm">
                {currentEntry.date}
              </div>
              <button onClick={() => handleDelete(currentEntry.id)} className="text-slate-300 hover:text-red-500 transition-colors p-2 bg-slate-50 rounded-full">
                <Trash2 size={20} />
              </button>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-3 leading-tight tracking-tight">{currentEntry.artist}</h2>
            <div className="flex items-center text-slate-600 mb-8 font-medium">
              <MapPin size={18} className="mr-2 text-violet-500" />
              <span>{currentEntry.venue}</span>
            </div>
            <div className="flex items-center justify-between mb-8 p-5 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Rating</span>
              <StarRating rating={currentEntry.rating} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-violet-500 uppercase tracking-widest mb-4">Gallery Note</h4>
              <p className="text-slate-700 leading-8 whitespace-pre-wrap font-medium">{currentEntry.notes || 'No notes added.'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="antialiased text-slate-900 bg-slate-50 min-h-screen max-w-2xl mx-auto shadow-2xl overflow-hidden relative">
      {view === 'list' && <MainView />}
      {view === 'form' && <FormView />}
      {view === 'detail' && <DetailView />}
    </div>
  );
};

export default ArtLogApp;