import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Copy,
  Printer,
  Mic,
  MicOff,
  Sun,
  Moon,
  History,
  Sparkles,
  FileText,
  ShieldCheck,
  Plus,
  Check,
  X,
  RotateCcw
} from 'lucide-react';

const PROJECT_TYPES = [
  { id: 'auto', label: 'Auto-detect' },
  { id: 'web-app', label: 'Web & App' },
  { id: 'brand-design', label: 'Brand & Design' },
  { id: 'video-editing', label: 'Video Editing' },
  { id: 'creator-sponsorship', label: 'Creator Sponsorship' }
];

const HISTORY_KEY = 'briefcraft_history_v1';

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveHistory(items) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // ignore quota errors
  }
}

function recomputeScore(analysis) {
  const confirmed = analysis.confirmed?.length || 0;
  const unclear = analysis.unclear?.length || 0;
  const missing = analysis.missing?.length || 0;
  const contradictions = analysis.contradictions?.length || 0;
  const total = confirmed + unclear + missing + contradictions;
  if (!total) return { score: 0, label: 'Not ready', settled: 0, total: 0, explanation: 'No decisions yet.' };
  const score = Math.max(0, Math.min(100, Math.round((confirmed / total) * 100) - contradictions * 8));
  const label = score >= 80 ? 'Ready to build' : score >= 50 ? 'Needs clarification' : 'Not ready';
  return {
    score,
    label,
    settled: confirmed,
    total,
    explanation: `${confirmed} of ${total} decisions confirmed.`
  };
}

function HighlightedOriginal({ text, confirmed, unclear }) {
  const segments = useMemo(() => {
    const marks = [];
    for (const c of confirmed || []) {
      if (typeof c.start === 'number' && typeof c.end === 'number' && c.end > c.start) {
        marks.push({ start: c.start, end: c.end, type: 'ok' });
      }
    }
    for (const u of unclear || []) {
      if (typeof u.start === 'number' && typeof u.end === 'number' && u.end > u.start) {
        marks.push({ start: u.start, end: u.end, type: 'warn' });
      }
    }
    marks.sort((a, b) => a.start - b.start);

    const out = [];
    let cursor = 0;
    for (const m of marks) {
      if (m.start < cursor) continue;
      if (m.start > cursor) out.push({ text: text.slice(cursor, m.start), type: 'plain' });
      out.push({ text: text.slice(m.start, m.end), type: m.type });
      cursor = m.end;
    }
    if (cursor < text.length) out.push({ text: text.slice(cursor), type: 'plain' });
    return out;
  }, [text, confirmed, unclear]);

  return (
    <div style={{ fontSize: 13, lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
      {segments.map((seg, i) =>
        seg.type === 'plain' ? (
          <span key={i}>{seg.text}</span>
        ) : (
          <mark key={i} className={seg.type === 'ok' ? 'hl-ok' : 'hl-warn'}>
            {seg.text}
          </mark>
        )
      )}
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('briefcraft_theme') || 'light');
  const [health, setHealth] = useState({ ok: true, mode: 'checking', model: '' });
  const [text, setText] = useState('');
  const [projectType, setProjectType] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [maskedPreview, setMaskedPreview] = useState(null);
  const [listening, setListening] = useState(false);

  const [analysis, setAnalysis] = useState(null);
  const [stage, setStage] = useState(1);
  const [replyText, setReplyText] = useState('');
  const [pendingChanges, setPendingChanges] = useState([]);
  const [replyConflicts, setReplyConflicts] = useState([]);
  const [replyLoading, setReplyLoading] = useState(false);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState(loadHistory);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('briefcraft_theme', theme);
  }, [theme]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth({ ok: false, mode: 'offline', model: '' }));
  }, []);

  function copyText(content, id) {
    navigator.clipboard?.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
  }

  function persistSession(updated) {
    const entry = {
      id: updated.sessionId || `sess-${Date.now()}`,
      title: updated.brief?.title || 'Untitled Request',
      updatedAt: new Date().toISOString(),
      score: updated.readiness?.score ?? 0,
      analysis: updated
    };
    const next = [entry, ...history.filter((h) => h.id !== entry.id)];
    setHistory(next);
    saveHistory(next);
  }

  async function handlePreviewMask() {
    if (!text.trim()) return;
    if (maskedPreview) {
      setMaskedPreview(null);
      return;
    }
    const res = await fetch('/api/preview-mask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const data = await res.json();
    setMaskedPreview(data);
  }

  function handleVoiceToggle() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError('Voice dictation is not supported in this browser.');
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript || '';
      if (spoken) setText((prev) => (prev ? `${prev} ${spoken}` : spoken));
    };
    rec.start();
  }

  async function handleFileAttach(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setText((prev) => (prev ? `${prev}\n\n${content}` : content).slice(0, 20000));
    } catch {
      setError('Could not read that file—please paste the text directly.');
    }
  }

  async function handleAnalyse(e) {
    e?.preventDefault();
    setError('');
    if (text.trim().length < 20) {
      setError('Please enter at least 20 characters describing the client request.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, projectType })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      const withId = { ...data, sessionId: `sess-${Date.now()}` };
      setAnalysis(withId);
      setStage(1);
      setPendingChanges([]);
      setReplyConflicts([]);
      persistSession(withId);
    } catch (err) {
      setError(err.message || 'Could not analyse request.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCompareReply() {
    if (!replyText.trim() || !analysis) return;
    setReplyLoading(true);
    try {
      const res = await fetch('/api/compare-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentAnalysis: analysis, replyText })
      });
      const data = await res.json();
      setPendingChanges((prev) => [...prev, ...(data.changes || [])]);
      setReplyConflicts((prev) => [...prev, ...(data.conflicts || [])]);
      setReplyText('');
    } finally {
      setReplyLoading(false);
    }
  }

  function handleApproveChange(change) {
    setPendingChanges((prev) => prev.filter((c) => c.id !== change.id));
    setAnalysis((prev) => {
      if (!prev) return prev;
      const newConf = {
        id: `conf-reply-${Date.now()}`,
        title: change.title,
        detail: change.detail,
        category: 'Client Reply',
        quote: change.quote
      };
      const nextConfirmed = [...(prev.confirmed || []), newConf];
      const nextMissing = (prev.missing || []).filter(
        (m) => !change.resolvesTopic || m.title.toLowerCase() !== change.resolvesTopic.toLowerCase()
      );
      const nextUnclear = (prev.unclear || []).filter(
        (u) => !change.resolvesTopic || u.title.toLowerCase() !== change.resolvesTopic.toLowerCase()
      );
      const nextBrief = {
        ...prev.brief,
        deliverables: [
          ...(prev.brief.deliverables || []),
          { id: newConf.id, title: newConf.title, detail: newConf.detail, quote: newConf.quote, done: false }
        ]
      };
      const updated = {
        ...prev,
        confirmed: nextConfirmed,
        missing: nextMissing,
        unclear: nextUnclear,
        brief: nextBrief
      };
      updated.readiness = recomputeScore(updated);
      persistSession(updated);
      return updated;
    });
  }

  function handleRejectChange(id) {
    setPendingChanges((prev) => prev.filter((c) => c.id !== id));
  }

  async function handleLoadIdeas() {
    if (!analysis) return;
    setIdeasLoading(true);
    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentAnalysis: analysis })
      });
      const data = await res.json();
      setAnalysis((prev) => ({ ...prev, ideas: data.ideas || [] }));
    } finally {
      setIdeasLoading(false);
    }
  }

  function promoteIdeaToScope(idea) {
    setAnalysis((prev) => {
      const updated = {
        ...prev,
        ideas: (prev.ideas || []).filter((i) => i.id !== idea.id),
        brief: {
          ...prev.brief,
          deliverables: [
            ...(prev.brief.deliverables || []),
            { id: idea.id, title: idea.title, detail: idea.detail, quote: 'Added from optional ideas', done: false }
          ]
        }
      };
      persistSession(updated);
      return updated;
    });
  }

  function updateBriefField(field, value) {
    setAnalysis((prev) => {
      const updated = { ...prev, brief: { ...prev.brief, [field]: value } };
      persistSession(updated);
      return updated;
    });
  }

  function toggleDeliverable(id) {
    setAnalysis((prev) => {
      const updated = {
        ...prev,
        brief: {
          ...prev.brief,
          deliverables: (prev.brief.deliverables || []).map((d) => (d.id === id ? { ...d, done: !d.done } : d))
        }
      };
      persistSession(updated);
      return updated;
    });
  }

  function formatQuestions(format) {
    const qs = analysis?.questions || [];
    if (format === 'whatsapp') {
      return `Hi! Before we start, could you please confirm these quick points?\n\n${qs
        .map((q, i) => `${i + 1}. ${q.question}`)
        .join('\n')}\n\nOnce confirmed, I'll finalize the brief and timeline.`;
    }
    if (format === 'email') {
      return `Subject: Quick questions before we finalize the project brief\n\nHi,\n\nThanks for sending over the details. To make sure we align on scope and timeline without making assumptions, could you clarify:\n\n${qs
        .map((q, i) => `${i + 1}. [${q.priority.toUpperCase()}] ${q.question}`)
        .join('\n')}\n\nBest regards,`;
    }
    return qs.map((q, i) => `${i + 1}. ${q.question}`).join('\n');
  }

  function formatBriefText() {
    if (!analysis) return '';
    const b = analysis.brief;
    return [
      `PROJECT BRIEF: ${b.title}`,
      `\nOVERVIEW\n${b.overview}`,
      `\nCONFIRMED DELIVERABLES\n${(b.deliverables || []).length ? b.deliverables.map((d) => `- ${d.title}: ${d.detail}`).join('\n') : '- TO BE CONFIRMED'}`,
      `\nTIMELINE: ${b.timeline}`,
      `BUDGET: ${b.budget}`,
      `CONTENT OWNER: ${b.contentOwner}`,
      `ACCEPTANCE CRITERIA: ${b.acceptanceCriteria}`,
      `\nSTILL OPEN (DO NOT ASSUME)\n${(b.openItems || []).length ? b.openItems.map((o) => `- ${o}`).join('\n') : '- None'}`
    ].join('\n');
  }

  function formatBuildPrompt() {
    if (!analysis) return '';
    const b = analysis.brief;
    return `You are building "${b.title}".\n\nCONFIRMED REQUIREMENTS ONLY:\n${
      (b.deliverables || []).length
        ? b.deliverables.map((d) => `- ${d.title} (${d.detail}) [Client quote: "${d.quote}"]`).join('\n')
        : '- None confirmed yet.'
    }\n\nCONSTRAINTS:\n- Timeline: ${b.timeline}\n- Budget: ${b.budget}\n- Content Owner: ${b.contentOwner}\n- Acceptance Criteria: ${b.acceptanceCriteria}\n\nDO NOT ASSUME THESE OPEN DECISIONS (ask before implementing):\n${
      (b.openItems || []).map((o) => `- ${o}`).join('\n') || '- None'
    }`;
  }

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="brand-name">BriefCraft</span>
          <span className="status-pill">
            <span className={`dot ${health.mode === 'ai' ? '' : 'warn'}`} />
            {health.mode === 'ai' ? 'AI Online' : 'Quick Check Mode'}
          </span>
        </div>
        <div className="topbar-actions">
          {analysis && (
            <button className="btn btn-sm" onClick={() => setAnalysis(null)}>
              <RotateCcw size={14} /> New request
            </button>
          )}
          <button className="btn btn-sm" onClick={() => setHistoryOpen(true)}>
            <History size={14} /> History ({history.length})
          </button>
          <button
            className="btn btn-sm"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>
        </div>
      </header>

      <main className="container">
        {!analysis ? (
          <section className="hero">
            <div>
              <span className="badge b-warn" style={{ marginBottom: 12 }}>
                Zero-Assumption Brief Builder
              </span>
              <h1>Turn a vague client message into a clear project brief.</h1>
              <p className="lede">
                Paste a messy WhatsApp message or email. BriefCraft separates what the client actually confirmed
                (quoting their exact words), what is vague, and what is still undecided.
              </p>
              <ul className="promise-list">
                <li><CheckCircle2 size={17} color="var(--ok)" /> Every Confirmed point carries a verbatim client quote verified by code.</li>
                <li><AlertTriangle size={17} color="var(--warn)" /> Vague English &amp; Hinglish words and risky clauses are flagged automatically.</li>
                <li><HelpCircle size={17} color="var(--miss)" /> Unsettled decisions stay <b>TO BE CONFIRMED</b> until the client answers.</li>
                <li><ShieldCheck size={17} color="var(--accent)" /> Emails, phones, PAN, Aadhaar, and UPI IDs are masked before any AI call.</li>
              </ul>
            </div>

            <form className="card" onSubmit={handleAnalyse}>
              <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent)' }}>
                Project Type
              </div>
              <div className="chips">
                {PROJECT_TYPES.map((pt) => (
                  <button
                    type="button"
                    key={pt.id}
                    className={`chip ${projectType === pt.id ? 'active' : ''}`}
                    onClick={() => setProjectType(pt.id)}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>

              {error && <div className="error-box">{error}</div>}

              <textarea
                rows={8}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setMaskedPreview(null);
                }}
                placeholder="Paste the client's message or email here (minimum 20 characters)..."
              />

              <div className="input-meta">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-sm" onClick={handleVoiceToggle}>
                    {listening ? <MicOff size={14} /> : <Mic size={14} />}
                    {listening ? 'Stop voice' : 'Dictate'}
                  </button>
                  <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                    <FileText size={14} /> Attach .txt/.md
                    <input type="file" accept=".txt,.md,.eml" hidden onChange={handleFileAttach} />
                  </label>
                  <button type="button" className="btn btn-sm" onClick={handlePreviewMask}>
                    <ShieldCheck size={14} /> {maskedPreview ? 'Hide masked' : 'Review what is sent'}
                  </button>
                </div>
                <span className="mono">{text.length} / 20,000</span>
              </div>

              {maskedPreview && (
                <div className="item" style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                    Masked preview ({maskedPreview.maskedCount} sensitive item(s) hidden before AI):
                  </div>
                  <div className="mono" style={{ fontSize: 12, whiteSpace: 'pre-wrap', color: 'var(--muted)' }}>
                    {maskedPreview.masked}
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px 16px' }} disabled={loading}>
                {loading ? 'Analysing request...' : 'Review request'}
              </button>
            </form>
          </section>
        ) : (
          <>
            {analysis.mode === 'quick-check' && (
              <div className="banner-warn no-print">
                <b>Offline Quick Check:</b> {analysis.fallbackReason || 'Running without AI.'} Nothing is marked Confirmed automatically.
              </div>
            )}

            <div className="stage-tabs no-print">
              <button className={`stage-tab ${stage === 1 ? 'active' : ''}`} onClick={() => setStage(1)}>
                <span>1. Understood</span>
                <span className="badge b-ok">{analysis.confirmed.length}</span>
              </button>
              <button className={`stage-tab ${stage === 2 ? 'active' : ''}`} onClick={() => setStage(2)}>
                <span>2. Clarify</span>
                <span className="badge b-warn">{analysis.questions.length}</span>
              </button>
              <button className={`stage-tab ${stage === 3 ? 'active' : ''}`} onClick={() => setStage(3)}>
                <span>3. Scope &amp; Ideas</span>
                <span className="badge b-ok">{analysis.brief.deliverables.length}</span>
              </button>
              <button className={`stage-tab ${stage === 4 ? 'active' : ''}`} onClick={() => setStage(4)}>
                <span>4. Final Brief</span>
                <span className="badge b-miss">{analysis.readiness.score}%</span>
              </button>
            </div>

            <div className="workspace">
              <div className="card">
                {stage === 1 && (
                  <>
                    <h2 style={{ fontSize: 28, marginBottom: 6 }}>What we understood</h2>
                    <p style={{ color: 'var(--muted)', marginBottom: 18 }}>{analysis.brief.overview}</p>

                    <h3 style={{ fontSize: 19, marginBottom: 6 }}>Confirmed ({analysis.confirmed.length})</h3>
                    {analysis.confirmed.length === 0 ? (
                      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
                        No points are confirmed yet. Every confirmed point requires an exact verbatim client quote.
                      </p>
                    ) : (
                      <div className="item-list" style={{ marginBottom: 18 }}>
                        {analysis.confirmed.map((c) => (
                          <div key={c.id} className="item">
                            <div className="item-head">
                              <strong>{c.title}</strong>
                              <span className="badge b-ok">{c.category}</span>
                            </div>
                            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{c.detail}</div>
                            <span className="quote">“{c.quote}”</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <h3 style={{ fontSize: 19, marginBottom: 6 }}>Unclear &amp; Vague ({analysis.unclear.length})</h3>
                    <div className="item-list" style={{ marginBottom: 18 }}>
                      {analysis.unclear.map((u) => (
                        <div key={u.id} className="item">
                          <div className="item-head">
                            <strong>{u.title}</strong>
                            <span className="badge b-warn">Unclear</span>
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--muted)' }}>{u.detail}</div>
                          {u.quote && <span className="quote">“{u.quote}”</span>}
                        </div>
                      ))}
                    </div>

                    <h3 style={{ fontSize: 19, marginBottom: 6 }}>Missing Decisions ({analysis.missing.length})</h3>
                    <div className="item-list" style={{ marginBottom: 18 }}>
                      {analysis.missing.map((m) => (
                        <div key={m.id} className="item">
                          <div className="item-head">
                            <strong>{m.title}</strong>
                            <span className="badge b-miss">{m.impact} impact</span>
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--muted)' }}>{m.question}</div>
                        </div>
                      ))}
                    </div>

                    {analysis.riskyTerms?.length > 0 && (
                      <>
                        <h3 style={{ fontSize: 19, marginBottom: 6 }}>Risky Terms to Agree ({analysis.riskyTerms.length})</h3>
                        <div className="item-list">
                          {analysis.riskyTerms.map((r) => (
                            <div key={r.id} className="item">
                              <div className="item-head">
                                <strong>{r.label}</strong>
                                <span className="badge b-miss">Risky wording</span>
                              </div>
                              <span className="quote">“{r.quote}”</span>
                              <div style={{ fontSize: 13, marginTop: 8, color: 'var(--muted)' }}>
                                <b>Suggested reply:</b> {r.suggestedReply}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </>
                )}

                {stage === 2 && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                      <h2 style={{ fontSize: 28 }}>Questions to send the client</h2>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button className="btn btn-sm" onClick={() => copyText(formatQuestions('email'), 'q-email')}>
                          <Copy size={13} /> {copiedId === 'q-email' ? 'Copied!' : 'Email'}
                        </button>
                        <button className="btn btn-sm" onClick={() => copyText(formatQuestions('whatsapp'), 'q-wa')}>
                          <Copy size={13} /> {copiedId === 'q-wa' ? 'Copied!' : 'WhatsApp'}
                        </button>
                        <button className="btn btn-sm" onClick={() => copyText(formatQuestions('plain'), 'q-plain')}>
                          <Copy size={13} /> {copiedId === 'q-plain' ? 'Copied!' : 'Plain list'}
                        </button>
                      </div>
                    </div>

                    <div className="item-list" style={{ marginBottom: 22 }}>
                      {analysis.questions.map((q, idx) => (
                        <div key={q.id} className="item">
                          <div className="item-head">
                            <strong>{idx + 1}. {q.question}</strong>
                            <span className={`badge ${q.priority === 'high' ? 'b-miss' : 'b-warn'}`}>{q.priority}</span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>Topic: {q.topic}</div>
                        </div>
                      ))}
                    </div>

                    <h3 style={{ fontSize: 20, marginBottom: 8 }}>Paste client reply</h3>
                    <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>
                      Every extracted change waits for your approval before touching the brief or readiness score.
                    </p>
                    <textarea
                      rows={4}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Paste the client's reply here..."
                    />
                    <button className="btn btn-primary btn-sm" style={{ marginTop: 10 }} onClick={handleCompareReply} disabled={replyLoading || !replyText.trim()}>
                      {replyLoading ? 'Checking reply...' : 'Compare reply against brief'}
                    </button>

                    {replyConflicts.length > 0 && (
                      <div className="item-list" style={{ marginTop: 14 }}>
                        {replyConflicts.map((c) => (
                          <div key={c.id} className="item" style={{ borderColor: 'var(--miss)' }}>
                            <span className="badge b-miss">Conflict with earlier message</span>
                            <div style={{ fontWeight: 600, marginTop: 4 }}>{c.title}</div>
                            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                              Earlier: “{c.earlierQuote}” · Reply: “{c.replyQuote}”
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {pendingChanges.length > 0 && (
                      <div className="item-list" style={{ marginTop: 14 }}>
                        {pendingChanges.map((ch) => (
                          <div key={ch.id} className="item">
                            <div className="item-head">
                              <strong>{ch.title}</strong>
                              <span className="badge b-warn">{ch.type}</span>
                            </div>
                            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{ch.detail}</div>
                            {ch.quote && <span className="quote">“{ch.quote}”</span>}
                            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                              <button className="btn btn-primary btn-sm" onClick={() => handleApproveChange(ch)}>
                                <Check size={13} /> Accept into brief
                              </button>
                              <button className="btn btn-sm" onClick={() => handleRejectChange(ch.id)}>
                                <X size={13} /> Reject
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {stage === 3 && (
                  <>
                    <h2 style={{ fontSize: 28, marginBottom: 6 }}>Proposed scope &amp; optional ideas</h2>
                    <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
                      Confirmed deliverables form your checklist. Optional ideas stay strictly separate until you choose to add them.
                    </p>

                    <h3 style={{ fontSize: 19, marginBottom: 8 }}>Confirmed Deliverables ({analysis.brief.deliverables.length})</h3>
                    <div className="item-list" style={{ marginBottom: 22 }}>
                      {analysis.brief.deliverables.length === 0 ? (
                        <p style={{ fontSize: 13, color: 'var(--muted)' }}>No confirmed deliverables yet.</p>
                      ) : (
                        analysis.brief.deliverables.map((d) => (
                          <label key={d.id} className="item" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
                            <input type="checkbox" checked={Boolean(d.done)} onChange={() => toggleDeliverable(d.id)} style={{ marginTop: 4 }} />
                            <div>
                              <div style={{ fontWeight: 600, textDecoration: d.done ? 'line-through' : 'none' }}>{d.title}</div>
                              <div style={{ fontSize: 13, color: 'var(--muted)' }}>{d.detail}</div>
                              {d.quote && <span className="quote">“{d.quote}”</span>}
                            </div>
                          </label>
                        ))
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <h3 style={{ fontSize: 19 }}>Optional Ideas (Out of Scope)</h3>
                      <button className="btn btn-sm" onClick={handleLoadIdeas} disabled={ideasLoading}>
                        <Sparkles size={13} /> {ideasLoading ? 'Generating...' : 'Suggest ideas'}
                      </button>
                    </div>
                    <div className="item-list">
                      {(analysis.ideas || []).map((idea) => (
                        <div key={idea.id} className="item">
                          <div className="item-head">
                            <strong>{idea.title}</strong>
                            <span className="badge b-warn">{idea.effort} effort</span>
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>{idea.detail}</div>
                          <button className="btn btn-sm" onClick={() => promoteIdeaToScope(idea)}>
                            <Plus size={13} /> Add to scope
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {stage === 4 && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                      <h2 style={{ fontSize: 28 }}>Final Project Brief</h2>
                      <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button className="btn btn-sm" onClick={() => copyText(formatBriefText(), 'brief-copy')}>
                          <Copy size={13} /> {copiedId === 'brief-copy' ? 'Copied!' : 'Copy brief'}
                        </button>
                        <button className="btn btn-sm" onClick={() => copyText(formatBuildPrompt(), 'prompt-copy')}>
                          <Sparkles size={13} /> {copiedId === 'prompt-copy' ? 'Copied!' : 'Copy build prompt'}
                        </button>
                        <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
                          <Printer size={13} /> Export PDF
                        </button>
                      </div>
                    </div>

                    <div className="brief-field">
                      <label>Working Title</label>
                      <input type="text" value={analysis.brief.title} onChange={(e) => updateBriefField('title', e.target.value)} />
                    </div>
                    <div className="brief-field">
                      <label>Overview</label>
                      <textarea rows={3} value={analysis.brief.overview} onChange={(e) => updateBriefField('overview', e.target.value)} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div className="brief-field">
                        <label>Timeline</label>
                        <input type="text" value={analysis.brief.timeline} onChange={(e) => updateBriefField('timeline', e.target.value)} />
                      </div>
                      <div className="brief-field">
                        <label>Budget</label>
                        <input type="text" value={analysis.brief.budget} onChange={(e) => updateBriefField('budget', e.target.value)} />
                      </div>
                      <div className="brief-field">
                        <label>Content &amp; Assets Owner</label>
                        <input type="text" value={analysis.brief.contentOwner} onChange={(e) => updateBriefField('contentOwner', e.target.value)} />
                      </div>
                      <div className="brief-field">
                        <label>Acceptance Criteria</label>
                        <input type="text" value={analysis.brief.acceptanceCriteria} onChange={(e) => updateBriefField('acceptanceCriteria', e.target.value)} />
                      </div>
                    </div>

                    <div className="brief-field">
                      <label>Confirmed Deliverables</label>
                      <div className="item-list">
                        {analysis.brief.deliverables.length === 0 ? (
                          <div className="item mono" style={{ fontSize: 12 }}>TO BE CONFIRMED</div>
                        ) : (
                          analysis.brief.deliverables.map((d) => (
                            <div key={d.id} className="item">
                              <strong>{d.title}</strong> — <span style={{ color: 'var(--muted)', fontSize: 13 }}>{d.detail}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <aside className="sidebar">
                <div className="card">
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent)' }}>
                    Readiness Score
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                    <span className="score-big">{analysis.readiness.score}</span>
                    <span style={{ color: 'var(--muted)' }}>/ 100</span>
                    <span className={`badge ${analysis.readiness.score >= 80 ? 'b-ok' : analysis.readiness.score >= 50 ? 'b-warn' : 'b-miss'}`} style={{ marginLeft: 'auto' }}>
                      {analysis.readiness.label}
                    </span>
                  </div>
                  <div className="progress"><div style={{ width: `${analysis.readiness.score}%` }} /></div>
                  <p style={{ fontSize: 12, color: 'var(--muted)' }}>{analysis.readiness.explanation}</p>
                </div>

                <div className="card">
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent)', marginBottom: 8 }}>
                    The Client’s Words
                  </div>
                  <HighlightedOriginal
                    text={analysis.originalText}
                    confirmed={analysis.confirmed}
                    unclear={analysis.unclear}
                  />
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      {historyOpen && (
        <div className="drawer-backdrop" onClick={() => setHistoryOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 22 }}>Saved History</h3>
              <button className="btn btn-sm" onClick={() => setHistoryOpen(false)}><X size={14} /></button>
            </div>
            {history.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>No saved analyses yet.</p>
            ) : (
              <>
                <div className="item-list" style={{ marginBottom: 14 }}>
                  {history.map((h) => (
                    <div
                      key={h.id}
                      className="item"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setAnalysis(h.analysis);
                        setStage(1);
                        setHistoryOpen(false);
                      }}
                    >
                      <div className="item-head">
                        <strong style={{ fontSize: 13 }}>{h.title}</strong>
                        <span className="badge b-ok">{h.score}/100</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {new Date(h.updatedAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    setHistory([]);
                    saveHistory([]);
                  }}
                >
                  Clear local history
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
