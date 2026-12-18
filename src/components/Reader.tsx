import { useEffect, useRef, useState } from "react";
import ePub, { Book, Rendition } from "epubjs";
import { BookOpen, ChevronLeft, ChevronRight, List, Minus, Plus, Bookmark, Volume2, Pause, X } from "lucide-react";
import { BookRecord, Preferences } from "../lib/storage";
import { lookupWord, DictionaryEntry } from "../lib/dictionary";
import { speakText, stopSpeech } from "../lib/speech";

type Props = {
  book: BookRecord;
  prefs: Preferences;
  onClose: () => void;
  onProgress: (progress: number) => void;
};

export default function Reader({ book, prefs, onClose, onProgress }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const epubRef = useRef<Book | null>(null);
  const [ready, setReady] = useState(false);
  const [locationLabel, setLocationLabel] = useState("Opening book…");
  const [toc, setToc] = useState<{label: string; href: string}[]>([]);
  const [showToc, setShowToc] = useState(false);
  const [entry, setEntry] = useState<DictionaryEntry | null>(null);
  const [popup, setPopup] = useState<{x: number; y: number} | null>(null);
  const [selectedText, setSelectedText] = useState("");
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!frameRef.current) return;
    let active = true;
    const raw = book.dataUrl.split(",")[1];
    const binary = atob(raw);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const epub = ePub(bytes.buffer);
    epubRef.current = epub;
    const rendition = epub.renderTo(frameRef.current, {
      width: "100%", height: "100%", spread: "none", flow: "paginated"
    });
    renditionRef.current = rendition;
    rendition.themes.default({
      body: {
        "font-family": prefs.fontFamily + ", Georgia, serif !important",
        "font-size": prefs.fontSize + "px !important",
        "line-height": prefs.lineHeight + " !important",
        "padding": "24px 34px !important",
        "color": prefs.theme === "dark" ? "#e5e7eb" : prefs.theme === "sepia" ? "#43372c" : "#242424",
        "background": prefs.theme === "dark" ? "#171a21" : prefs.theme === "sepia" ? "#f3ead8" : "#ffffff"
      },
      "p": { "margin": "0 0 1em !important" },
      "a": { color: "#b77935" }
    });
    epub.loaded.navigation.then(nav => {
      if (active) setToc(nav.toc.map(item => ({ label: item.label, href: item.href })));
    });
    rendition.display().then(() => { if (active) setReady(true); });
    rendition.on("relocated", (loc: any) => {
      if (!active) return;
      const percentage = loc?.start?.percentage ?? 0;
      onProgress(Math.round(percentage * 100));
      setLocationLabel(`${Math.round(percentage * 100)}%`);
    });
    rendition.on("selected", (_cfi: string, contents: any) => {
      const text = contents?.window?.getSelection?.()?.toString()?.trim() || "";
      if (text) {
        setSelectedText(text);
        const range = contents.window.getSelection().getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const frameRect = frameRef.current?.getBoundingClientRect();
        if (frameRect) setPopup({ x: Math.min(rect.left + rect.width / 2, frameRect.width - 160), y: Math.max(12, rect.top - 12) });
      }
    });
    rendition.on("click", () => { /* selection popup is dismissed by clicking outside */ });
    return () => {
      active = false;
      stopSpeech();
      rendition.destroy();
      epub.destroy();
    };
  }, [book.id]);

  useEffect(() => {
    const rendition = renditionRef.current;
    if (!rendition) return;
    rendition.themes.default({
      body: {
        "font-family": prefs.fontFamily + ", Georgia, serif !important",
        "font-size": prefs.fontSize + "px !important",
        "line-height": prefs.lineHeight + " !important",
        "color": prefs.theme === "dark" ? "#e5e7eb" : prefs.theme === "sepia" ? "#43372c" : "#242424",
        "background": prefs.theme === "dark" ? "#171a21" : prefs.theme === "sepia" ? "#f3ead8" : "#ffffff"
      }
    });
  }, [prefs]);

  function lookup(text = selectedText) {
    const firstWord = text.split(/\s+/)[0];
    const found = lookupWord(firstWord);
    setEntry(found ?? { word: firstWord, definition: "This word is not in the bundled starter dictionary. Connect an expanded offline dictionary or use an online dictionary provider in a future release." });
    setSelectedText(firstWord);
  }
  function readCurrentChapter() {
    const contents = epubRef.current?.spine?.get?.(renditionRef.current?.location?.start?.index ?? 0);
    const text = contents?.document?.body?.innerText;
    if (!text) { alert("The chapter text is not ready yet."); return; }
    try { speakText(text, prefs.speechRate, () => setSpeaking(false)); setSpeaking(true); }
    catch (e) { alert(e instanceof Error ? e.message : "Speech playback failed."); }
  }
  function go(delta: number) {
    if (delta < 0) renditionRef.current?.prev();
    else renditionRef.current?.next();
  }

  return <div className={`reader-shell theme-${prefs.theme}`}>
    <header className="reader-topbar">
      <button className="icon-button" onClick={onClose} title="Back to library"><X size={19}/></button>
      <div className="reader-book-title"><BookOpen size={17}/><span>{book.title}</span></div>
      <div className="reader-tools">
        <button className="icon-button" onClick={() => setShowToc(!showToc)} title="Contents"><List size={19}/></button>
        <button className="icon-button" onClick={() => lookup(window.getSelection()?.toString() || "serendipity")} title="Dictionary"><Bookmark size={18}/></button>
        <button className="icon-button" onClick={() => speaking ? (stopSpeech(), setSpeaking(false)) : readCurrentChapter()} title="Read aloud">{speaking ? <Pause size={18}/> : <Volume2 size={18}/>}</button>
      </div>
    </header>
    <div className="reader-main">
      {showToc && <aside className="toc-panel"><div className="panel-heading">Contents</div>{toc.map((item, i) => <button key={i} onClick={() => { renditionRef.current?.display(item.href); setShowToc(false); }}>{item.label}</button>)}</aside>}
      <main className="reading-stage">
        {!ready && <div className="loading">Preparing your book…</div>}
        <div ref={frameRef} className="epub-frame" onContextMenu={e => { e.preventDefault(); const text = window.getSelection()?.toString().trim(); if (text) lookup(text); }}/>
        {entry && popup && <div className="dictionary-popover" style={{left: popup.x, top: popup.y}}>
          <button className="popover-close" onClick={() => {setEntry(null);setPopup(null);}}><X size={14}/></button>
          <strong>{entry.word}</strong>{entry.phonetic && <small>{entry.phonetic}</small>}
          {entry.partOfSpeech && <em>{entry.partOfSpeech}</em>}
          <p>{entry.definition}</p>{entry.example && <blockquote>{entry.example}</blockquote>}
          <button className="small-action" onClick={() => speakText(entry.word)}> <Volume2 size={13}/> Pronounce</button>
        </div>}
      </main>
    </div>
    <footer className="reader-footer">
      <button className="icon-button" onClick={() => go(-1)}><ChevronLeft size={20}/></button>
      <span>{locationLabel}</span>
      <button className="icon-button" onClick={() => go(1)}><ChevronRight size={20}/></button>
    </footer>
  </div>;
}