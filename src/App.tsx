import React, { useEffect, useMemo, useRef, useState } from 'react';
import './styles.css';

declare global {
  interface Window {
    fabric: any;
    Quill: any;
    jspdf: any;
    html2canvas: (element: HTMLElement, options?: Record<string, unknown>) => Promise<HTMLCanvasElement>;
  }
}

type Category =
  | 'Front Page'
  | 'City / Local News'
  | 'National News'
  | 'Editorial / Opinion'
  | 'Business / Economy'
  | 'Entertainment / Lifestyle'
  | 'Short News / Briefs';

type Priority = 'top' | 'high' | 'medium' | 'brief';
type PageSize = 'A4' | 'Tabloid';
interface NewsItem { id: string; headline: string; subheadline: string; content: string; photo?: string; category: Category; priority: Priority; }
interface Masthead { logo: string; title: string; tagline: string; date: string; edition: string; }
interface LayoutBlock { storyId: string; colStart: number; colSpan: number; }
interface NewspaperPage { id: number; title: string; category: Category | 'Advertisement'; blocks: LayoutBlock[]; isAdPage?: boolean; }

const categories: Category[] = ['Front Page', 'City / Local News', 'National News', 'Editorial / Opinion', 'Business / Economy', 'Entertainment / Lifestyle', 'Short News / Briefs'];
const pageBlueprint = [
  { id: 1, title: 'Front Page', category: 'Front Page' },
  { id: 2, title: 'City & Local', category: 'City / Local News' },
  { id: 3, title: 'National', category: 'National News' },
  { id: 4, title: 'Editorial', category: 'Editorial / Opinion' },
  { id: 5, title: 'Business', category: 'Business / Economy' },
  { id: 6, title: 'Entertainment', category: 'Entertainment / Lifestyle' },
  { id: 7, title: 'Briefs', category: 'Short News / Briefs' },
  { id: 8, title: 'Advertisements', category: 'Advertisement' },
] as const;
const prioritySpan: Record<Priority, number> = { top: 12, high: 6, medium: 4, brief: 3 };

const seed = () => Array.from({ length: 24 }).map((_, i) => ({
  id: `story-${i + 1}`,
  headline: `Sample Headline ${i + 1}`,
  subheadline: 'Auto-generated summary for newsroom planning',
  content: `यह नमूना समाचार अनुच्छेद है। This story ${i + 1} demonstrates bilingual typography and newspaper readability.`,
  category: categories[i % categories.length],
  priority: i % 7 === 0 ? 'top' : i % 5 === 0 ? 'high' : i % 3 === 0 ? 'brief' : 'medium',
} as NewsItem));

const layoutAI = (stories: NewsItem[]): NewspaperPage[] => pageBlueprint.map((p) => {
  if (p.category === 'Advertisement') {
    return { id: p.id, title: p.title, category: p.category, isAdPage: true, blocks: [{ storyId: 'ad-1', colStart: 1, colSpan: 12 }, { storyId: 'ad-2', colStart: 1, colSpan: 6 }, { storyId: 'ad-3', colStart: 7, colSpan: 6 }] };
  }
  const list = stories.filter((s) => s.category === p.category).sort((a, b) => ['top', 'high', 'medium', 'brief'].indexOf(a.priority) - ['top', 'high', 'medium', 'brief'].indexOf(b.priority));
  let cursor = 1;
  const blocks = list.map((story, index) => {
    let span = prioritySpan[story.priority];
    if (p.id === 1 && index === 0) span = 12;
    if (cursor + span - 1 > 12) cursor = 1;
    const block = { storyId: story.id, colStart: cursor, colSpan: span };
    cursor += span;
    return block;
  });
  return { id: p.id, title: p.title, category: p.category, blocks };
});

const App: React.FC = () => {
  const [stories, setStories] = useState<NewsItem[]>(seed());
  const [pages, setPages] = useState<NewspaperPage[]>(() => layoutAI(seed()));
  const [selectedStoryId, setSelectedStoryId] = useState('story-1');
  const [selectedPage, setSelectedPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>('A4');
  const [masthead, setMasthead] = useState<Masthead>({ logo: '📰', title: 'Janta Rockz AI Newsroom', tagline: 'Truth, Analysis, and Public Voice', date: new Date().toLocaleDateString(), edition: 'Morning Edition' });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const quillHost = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<any>(null);
  const map = useMemo(() => new Map(stories.map((s) => [s.id, s])), [stories]);

  useEffect(() => {
    if (!quillHost.current || quillRef.current || !window.Quill) return;
    quillRef.current = new window.Quill(quillHost.current, { theme: 'snow' });
    quillRef.current.on('text-change', () => {
      const html = quillRef.current.root.innerHTML;
      setStories((prev) => prev.map((s) => (s.id === selectedStoryId ? { ...s, content: html } : s)));
    });
  }, [selectedStoryId]);

  useEffect(() => {
    const s = map.get(selectedStoryId);
    if (s && quillRef.current) quillRef.current.root.innerHTML = s.content;
  }, [selectedStoryId, map]);

  useEffect(() => {
    if (!canvasRef.current || !window.fabric) return;
    const canvas = new window.fabric.Canvas(canvasRef.current, { backgroundColor: '#fffef8' });
    const page = pages.find((p) => p.id === selectedPage);
    if (!page) return;
    page.blocks.forEach((b: LayoutBlock, idx: number) => {
      const x = ((b.colStart - 1) / 12) * 860 + 10;
      const w = (b.colSpan / 12) * 840;
      const y = 20 + idx * 70;
      const rect = new window.fabric.Rect({ left: x, top: y, width: w, height: 56, fill: '#f4efe1', stroke: '#8d8060' });
      const txt = new window.fabric.Text((map.get(b.storyId)?.headline ?? `Ad ${idx + 1}`).slice(0, 40), { left: x + 8, top: y + 20, fontSize: 13 });
      canvas.add(new window.fabric.Group([rect, txt], { left: x, top: y }));
    });
    canvas.on('object:modified', () => {
      const blocks = canvas.getObjects().map((obj: any, index: number) => {
        const colStart = Math.min(12, Math.max(1, Math.round((obj.left ?? 0) / (860 / 12)) + 1));
        const colSpan = Math.min(12, Math.max(1, Math.round((obj.getScaledWidth() / 860) * 12)));
        return { ...page.blocks[index], colStart, colSpan };
      });
      setPages((prev) => prev.map((p) => (p.id === selectedPage ? { ...p, blocks } : p)));
    });
    return () => canvas.dispose();
  }, [pages, selectedPage, map]);

  const selected = map.get(selectedStoryId);
  const update = (id: string, key: keyof NewsItem, value: string) => setStories((prev) => prev.map((s) => (s.id === id ? { ...s, [key]: value } : s)));

  const exportPagePng = async (id: number) => {
    const node = document.getElementById(`page-${id}`);
    if (!node || !window.html2canvas) return;
    const canvas = await window.html2canvas(node, { scale: 2 });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `newspaper-page-${id}.png`;
    a.click();
  };

  const exportPdf = async () => {
    if (!window.jspdf || !window.html2canvas) return;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', pageSize === 'A4' ? 'a4' : [432, 279]);
    for (let i = 0; i < pages.length; i += 1) {
      const node = document.getElementById(`page-${pages[i].id}`);
      if (!node) continue;
      const canvas = await window.html2canvas(node, { scale: 3 });
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      if (i > 0) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, width, height);
    }
    pdf.save('janta-rockz-newspaper.pdf');
  };

  return <div className="app-shell">
    <header className="toolbar">
      <button onClick={() => localStorage.setItem('janta-news', JSON.stringify({ stories, pages, masthead }))}>SAVE</button>
      <button onClick={() => setPages(layoutAI(stories))}>GENERATE NEWSPAPER</button>
      <button onClick={() => { const id = `story-${Date.now()}`; setStories((p) => [...p, { id, headline: 'New headline', subheadline: 'New subheadline', content: 'Write story here...', category: 'City / Local News', priority: 'medium' }]); setSelectedStoryId(id); }}>ADD NEWS</button>
      <button onClick={exportPdf}>EXPORT PDF</button>
      <button onClick={() => window.print()}>PRINT</button>
      <button className="download-btn" onClick={exportPdf}>Download Newspaper</button>
    </header>
    <div className="layout">
      <aside className="left-panel">
        <h3>News List ({stories.length})</h3>
        <div className="story-list">{stories.map((s) => <button key={s.id} className={s.id === selectedStoryId ? 'story-item active' : 'story-item'} onClick={() => setSelectedStoryId(s.id)}><strong>{s.headline}</strong><span>{s.category}</span></button>)}</div>
        {selected && <div className="editor-panel"><h4>Story Editor</h4>
          <input value={selected.headline} onChange={(e) => update(selected.id, 'headline', e.target.value)} />
          <input value={selected.subheadline} onChange={(e) => update(selected.id, 'subheadline', e.target.value)} />
          <select value={selected.category} onChange={(e) => update(selected.id, 'category', e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={selected.priority} onChange={(e) => update(selected.id, 'priority', e.target.value)}><option value="top">Top</option><option value="high">Second</option><option value="medium">Medium</option><option value="brief">Brief</option></select>
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => update(selected.id, 'photo', String(r.result)); r.readAsDataURL(f); }} />
          <div ref={quillHost} className="quill-box" />
        </div>}
        <div className="ads-box"><h4>Advertisement Blocks</h4><p>Page 8 reserved for ads.</p></div>
      </aside>
      <main className="center-panel">
        <section className="masthead-editor">
          <input value={masthead.logo} onChange={(e) => setMasthead((m) => ({ ...m, logo: e.target.value }))} />
          <input value={masthead.title} onChange={(e) => setMasthead((m) => ({ ...m, title: e.target.value }))} />
          <input value={masthead.tagline} onChange={(e) => setMasthead((m) => ({ ...m, tagline: e.target.value }))} />
          <input value={masthead.edition} onChange={(e) => setMasthead((m) => ({ ...m, edition: e.target.value }))} />
          <select value={pageSize} onChange={(e) => setPageSize(e.target.value as PageSize)}><option value="A4">A4</option><option value="Tabloid">Tabloid</option></select>
        </section>
        <section className="page-switcher">{pages.map((p) => <button key={p.id} className={selectedPage === p.id ? 'active' : ''} onClick={() => setSelectedPage(p.id)}>Page {p.id}</button>)}</section>
        <section className="canvas-editor"><h3>Drag & Drop Layout Editor (Fabric.js)</h3><canvas ref={canvasRef} width={880} height={540} /></section>
        <section className="newspaper-preview-grid">{pages.map((p) => <article key={p.id} className={`newspaper-page ${pageSize.toLowerCase()}`} id={`page-${p.id}`}><div className="masthead"><div>{masthead.logo}</div><div><h1>{masthead.title}</h1><p>{masthead.tagline}</p></div><div><p>{masthead.date}</p><p>{masthead.edition}</p><p>Page {p.id}</p></div></div><h2 className="section-title">{p.title}</h2>{p.isAdPage ? <div className="ad-page"><div>Full Width Advertisement</div><div>Half Page Ad</div><div>Half Page Ad</div></div> : <div className="grid-12">{p.blocks.map((b) => { const s = map.get(b.storyId); if (!s) return null; return <div key={b.storyId} className={`story-block p-${s.priority}`} style={{ gridColumn: `${b.colStart} / span ${b.colSpan}` }}><h3>{s.headline}</h3><h4>{s.subheadline}</h4>{s.photo && <img src={s.photo} alt={s.headline} />}<p>{s.content.replace(/<[^>]+>/g, '').slice(0, 280)}...</p></div>; })}</div>}<div className="page-actions"><button onClick={() => exportPagePng(p.id)}>Download PNG</button></div></article>)}</section>
      </main>
    </div>
  </div>;
};

export default App;
