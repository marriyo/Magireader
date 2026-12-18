import { useMemo, useRef, useState } from "react";
import { BookOpen, Plus, Search, Settings, Grid3X3, List, Clock3, Trash2, FileText, X, Moon, Sun, Coffee, Volume2, Minus, Bookmark } from "lucide-react";
import Reader from "./components/Reader";
import { BookRecord, loadBooks, saveBooks, loadPreferences, savePreferences, Preferences, makeId } from "./lib/storage";

export default function App() {
  const [books, setBooks] = useState<BookRecord[]>(loadBooks);
  const [prefs, setPrefs] = useState<Preferences>(loadPreferences);
  const [activeBook, setActiveBook] = useState<BookRecord | null>(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => books.filter(b => `${b.title} ${b.author}`.toLowerCase().includes(query.toLowerCase())), [books, query]);

  function updateBooks(next: BookRecord[]) { setBooks(next); saveBooks(next); }
  async function importFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (!file.name.toLowerCase().endsWith(".epub")) { alert(`${file.name} is not an EPUB file.`); continue; }
      if (file.size > 80 * 1024 * 1024) { alert(`${file.name} exceeds the 80 MB starter-app limit.`); continue; }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file);
      });
      const title = file.name.replace(/\.epub$/i, "").replace(/[_-]/g, " ");
      const record: BookRecord = { id: makeId(), title, author: "Unknown author", fileName: file.name, dataUrl, addedAt: Date.now(), progress: 0 };
      updateBooks([...loadBooks(), record]);
    }
  }
  function openBook(book: BookRecord) {
    const updated = books.map(b => b.id === book.id ? {...b, lastOpened: Date.now()} : b);
    updateBooks(updated);
    setActiveBook(updated.find(b => b.id === book.id) ?? book);
  }
  function updateProgress(progress: number) {
    if (!activeBook) return;
    const updated = loadBooks().map(b => b.id === activeBook.id ? {...b, progress} : b);
    updateBooks(updated);
  }
  function changePrefs(next: Preferences) { setPrefs(next); savePreferences(next); }

  if (activeBook) return <Reader book={activeBook} prefs={prefs} onClose={() => setActiveBook(null)} onProgress={updateProgress}/>;

  return <div className={`app-shell theme-${prefs.theme}`}>
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><BookOpen size={22}/></div><div><b>magi reader</b><small>by Magi Solutions</small></div></div>
      <div className="side-label">LIBRARY</div>
      <button className="side-link selected"><Grid3X3 size={17}/> All books <span>{books.length}</span></button>
      <button className="side-link"><Clock3 size={17}/> Recently read</button>
      <button className="side-link"><Bookmark size={17}/> Bookmarks</button>
      <div className="sidebar-bottom">
        <button className="side-link" onClick={() => setSettingsOpen(true)}><Settings size={17}/> Preferences</button>
        <div className="publisher">FREE & OPEN SOURCE<br/>Copyright © 2026 Magi Solutions</div>
      </div>
    </aside>
    <main className="library-main">
      <header className="library-header">
        <div><p className="eyebrow">YOUR PERSONAL LIBRARY</p><h1>Good reading begins here.</h1><p className="muted">A quiet place for the books you love.</p></div>
        <button className="primary-button" onClick={() => fileRef.current?.click()}><Plus size={18}/> Import EPUB</button>
        <input ref={fileRef} type="file" accept=".epub,application/epub+zip" multiple hidden onChange={e => {void importFiles(e.target.files);e.target.value="";}}/>
      </header>
      <div className="library-toolbar">
        <div className="search-box"><Search size={17}/><input placeholder="Search your library…" value={query} onChange={e => setQuery(e.target.value)}/>{query && <button onClick={() => setQuery("")}><X size={14}/></button>}</div>
        <div className="view-toggle"><button className={view==="grid"?"active":""} onClick={() => setView("grid")}><Grid3X3 size={17}/></button><button className={view==="list"?"active":""} onClick={() => setView("list")}><List size={17}/></button></div>
      </div>
      {filtered.length === 0 ? <section className="empty-state"><div className="empty-icon"><BookOpen size={32}/></div><h2>{books.length ? "No matching books" : "Your library is waiting"}</h2><p>{books.length ? "Try another title or author." : "Import an EPUB file to begin reading. Your library stays on this computer."}</p>{!books.length && <button className="primary-button" onClick={() => fileRef.current?.click()}><Plus size={17}/> Add your first book</button>}</section> :
        <section className={view === "grid" ? "book-grid" : "book-list"}>{filtered.map(book => <article className="book-card" key={book.id}>
          <button className="book-cover" onClick={() => openBook(book)}><div className="cover-symbol"><BookOpen size={34}/></div><span>EPUB</span></button>
          <div className="book-info"><button className="book-title" onClick={() => openBook(book)}>{book.title}</button><p>{book.author}</p><div className="progress-track"><i style={{width:`${book.progress || 0}%`}}/></div><small>{book.progress || 0}% read</small></div>
          <button className="delete-book" title="Remove from library" onClick={() => {if(confirm(`Remove “${book.title}” from your library?`)) updateBooks(books.filter(b=>b.id!==book.id));}}><Trash2 size={15}/></button>
        </article>)}</section>}
      <footer className="app-footer">Magi Reader <span>•</span> Made for readers <span>•</span> Magi Solutions</footer>
    </main>
    {settingsOpen && <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}><section className="settings-modal" onClick={e=>e.stopPropagation()}>
      <div className="modal-head"><div><p className="eyebrow">PERSONALIZE</p><h2>Reading preferences</h2></div><button className="icon-button" onClick={() => setSettingsOpen(false)}><X/></button></div>
      <label>Appearance</label><div className="theme-options">
        <button className={prefs.theme==="light"?"chosen":""} onClick={()=>changePrefs({...prefs,theme:"light"})}><Sun/> Light</button>
        <button className={prefs.theme==="sepia"?"chosen":""} onClick={()=>changePrefs({...prefs,theme:"sepia"})}><Coffee/> Sepia</button>
        <button className={prefs.theme==="dark"?"chosen":""} onClick={()=>changePrefs({...prefs,theme:"dark"})}><Moon/> Dark</button>
      </div>
      <label>Reading font</label><select value={prefs.fontFamily} onChange={e=>changePrefs({...prefs,fontFamily:e.target.value})}><option>Georgia</option><option>Arial</option><option>Verdana</option><option>Times New Roman</option></select>
      <label>Text size: {prefs.fontSize}px</label><input type="range" min="14" max="30" value={prefs.fontSize} onChange={e=>changePrefs({...prefs,fontSize:Number(e.target.value)})}/>
      <label>Line spacing: {prefs.lineHeight.toFixed(2)}</label><input type="range" min="1.2" max="2.2" step=".05" value={prefs.lineHeight} onChange={e=>changePrefs({...prefs,lineHeight:Number(e.target.value)})}/>
      <label>Speech speed: {prefs.speechRate.toFixed(1)}x</label><input type="range" min=".5" max="2.5" step=".1" value={prefs.speechRate} onChange={e=>changePrefs({...prefs,speechRate:Number(e.target.value)})}/>
      <p className="hint">Speech uses voices installed in Windows and available through the WebView speech engine.</p>
    </section></div>}
  </div>;
}