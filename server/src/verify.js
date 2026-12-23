const VAGUE_TERMS = [
  { pattern: /\b(asap|a\.s\.a\.p\.)\b/gi, reason: 'No concrete calendar date or milestone given.' },
  { pattern: /\b(quickly|soon|fast|urgent|urgently|jaldi|fatafat)\b/gi, reason: 'Relative timeline needs an exact target date.' },
  { pattern: /\b(modern|premium|clean|sleek|professional|minimal|nice|aesthetic|attractive)\b/gi, reason: 'Subjective design adjective—needs concrete examples or brand guidelines.' },
  { pattern: /\b(like\s+[A-Z][a-zA-Z0-9]+(?:\s+[A-Z][a-zA-Z0-9]+)?)\b/g, reason: 'Reference brand mentioned without specifying which features or visual elements to borrow.' },
  { pattern: /\b(around|approx|approximately|roughly|maybe)\s+[₹$€]?\s?\d[\d,.kK]*\b/gi, reason: 'Approximate number needs a firm agreed cap or range.' }
];

const RISKY_TERMS = [
  {
    pattern: /\b(unlimited\s+revisions?|revise\s+until\s+(?:happy|satisfied|perfect))\b/gi,
    label: 'Unlimited revisions',
    reply: 'We include 2 structured revision rounds so we stay on schedule; additional rounds can be billed separately.'
  },
  {
    pattern: /\b(pay(?:ment)?\s+after\s+(?:launch|delivery|completion)|no\s+advance)\b/gi,
    label: 'Payment only after launch',
    reply: 'Standard milestone billing is 40% upfront to reserve the slot, 30% on staging approval, and 30% before launch.'
  },
  {
    pattern: /\b(for\s+exposure|great\s+for\s+your\s+portfolio|unpaid\s+test|free\s+sample)\b/gi,
    label: 'Unpaid / exposure-based work',
    reply: 'Happy to share past work from my portfolio; paid discovery or a small scoped paid sprint works best for a trial.'
  },
  {
    pattern: /\b(rate\s+baad\s+mein|budget\s+baad\s+mein|decide\s+price\s+later)\b/gi,
    label: 'Pricing deferred until later',
    reply: 'Let us confirm a clear estimate and advance before starting work so there are no surprises for either side.'
  }
];

export const PROJECT_MISSING_CHECKS = {
  'web-app': [
    { id: 'pages', title: 'Exact pages or screens', category: 'Scope', impact: 'high', keywords: ['page', 'screen', 'home', 'about', 'contact', 'dashboard', 'landing'], question: 'Which exact pages or screens must be included in v1?' },
    { id: 'deadline', title: 'Target launch date', category: 'Timeline', impact: 'high', keywords: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec', 'week', 'day', 'date', '2026', '2027'], question: 'What exact calendar date do you need the finished site launched by?' },
    { id: 'budget', title: 'Confirmed budget', category: 'Budget', impact: 'high', keywords: ['₹', '$', 'rs', 'inr', 'usd', 'budget', '000', 'k', 'lakh'], question: 'What is your confirmed budget range for this build?' },
    { id: 'content', title: 'Content & asset ownership', category: 'Content', impact: 'medium', keywords: ['copy', 'text', 'photo', 'image', 'logo', 'content', 'assets'], question: 'Who will provide the written copy, logo, and images, and when will they be ready?' },
    { id: 'hosting', title: 'Domain & hosting setup', category: 'Technical', impact: 'medium', keywords: ['domain', 'hosting', 'vercel', 'netlify', 'aws', 'server', 'deploy'], question: 'Do you already have a domain and hosting account, or should we set those up?' },
    { id: 'done', title: 'What counts as done', category: 'Acceptance', impact: 'medium', keywords: ['acceptance', 'sign-off', 'criteria', 'done', 'approval', 'deliverable'], question: 'What specific deliverables and sign-off checks will mark this project complete?' }
  ],
  'brand-design': [
    { id: 'deliverables', title: 'Brand deliverables list', category: 'Scope', impact: 'high', keywords: ['logo', 'palette', 'typography', 'guidelines', 'brand book', 'packaging'], question: 'Which exact brand deliverables do you need (logo, palette, typography, brand guide)?' },
    { id: 'formats', title: 'Final file formats', category: 'Technical', impact: 'medium', keywords: ['svg', 'png', 'pdf', 'figma', 'ai', 'eps', 'vector'], question: 'Which file formats do you require at handoff (SVG, Figma, print PDF)?' },
    { id: 'deadline', title: 'Target delivery date', category: 'Timeline', impact: 'high', keywords: ['date', 'week', 'day', 'month', '2026', '2027'], question: 'What exact date do you need the final brand files by?' },
    { id: 'budget', title: 'Confirmed budget', category: 'Budget', impact: 'high', keywords: ['₹', '$', 'rs', 'inr', 'budget', 'k'], question: 'What is your approved budget for this brand project?' }
  ],
  'video-editing': [
    { id: 'length', title: 'Video duration & count', category: 'Scope', impact: 'high', keywords: ['minute', 'min', 'sec', 'reel', 'short', 'video', 'episode'], question: 'How many videos do you need and what is the target length of each?' },
    { id: 'aspect', title: 'Aspect ratio & platform', category: 'Technical', impact: 'medium', keywords: ['9:16', '16:9', 'youtube', 'instagram', 'reels', 'shorts', '4k', '1080p'], question: 'Which platforms and aspect ratios (16:9, 9:16) are we delivering for?' },
    { id: 'footage', title: 'Raw footage handoff', category: 'Content', impact: 'high', keywords: ['footage', 'drive', 'raw', 'clip', 'audio', 'script'], question: 'When and how will the raw footage, script, and brand assets be shared?' },
    { id: 'deadline', title: 'Target delivery date', category: 'Timeline', impact: 'high', keywords: ['date', 'week', 'day', 'month', '2026', '2027'], question: 'What exact date do you need the first cut and final export?' }
  ],
  'creator-sponsorship': [
    { id: 'deliverables', title: 'Sponsored deliverables', category: 'Scope', impact: 'high', keywords: ['reel', 'story', 'video', 'integration', 'post', 'shoutout'], question: 'Which exact deliverables are included (reels, stories, dedicated video, link in bio)?' },
    { id: 'usage', title: 'Usage rights & whitelisting', category: 'Terms', impact: 'high', keywords: ['usage', 'rights', 'paid', 'ad', 'whitelist', 'exclusivity'], question: 'Do you require paid ad usage rights or category exclusivity, and for how long?' },
    { id: 'budget', title: 'Sponsorship fee & payment terms', category: 'Budget', impact: 'high', keywords: ['₹', '$', 'rs', 'fee', 'budget', 'payment', 'invoice', 'k'], question: 'What is the agreed sponsorship fee and payment schedule?' },
    { id: 'deadline', title: 'Publish date & review window', category: 'Timeline', impact: 'high', keywords: ['date', 'post', 'publish', 'live', 'week', '2026', '2027'], question: 'What is the target publish date and draft approval turnaround?' }
  ]
};

export function locateQuote(originalText, quote) {
  if (!originalText || !quote || typeof quote !== 'string') return null;
  const trimmed = quote.trim();
  if (trimmed.length < 2) return null;

  let index = originalText.indexOf(trimmed);
  if (index !== -1) {
    return { start: index, end: index + trimmed.length, quote: originalText.slice(index, index + trimmed.length) };
  }

  const lowerOrig = originalText.toLowerCase();
  const lowerQuote = trimmed.toLowerCase();
  index = lowerOrig.indexOf(lowerQuote);
  if (index !== -1) {
    return { start: index, end: index + trimmed.length, quote: originalText.slice(index, index + trimmed.length) };
  }

  return null;
}

export function detectProjectType(text, requestedType = 'auto') {
  if (requestedType && requestedType !== 'auto' && PROJECT_MISSING_CHECKS[requestedType]) {
    return requestedType;
  }
  const lower = text.toLowerCase();
  if (/\b(sponsor|sponsorship|reel|influencer|brand deal|whitelisting|shoutout)\b/.test(lower)) return 'creator-sponsorship';
  if (/\b(video edit|youtube edit|premiere|after effects|footage|b-roll|color grad)\b/.test(lower)) return 'video-editing';
  if (/\b(logo|brand identity|brand book|packaging|typography|color palette)\b/.test(lower)) return 'brand-design';
  return 'web-app';
}

export function runDeterministicChecks(originalText, projectType) {
  const vagueFlags = [];
  const seenVague = new Set();

  for (const { pattern, reason } of VAGUE_TERMS) {
    pattern.lastIndex = 0;
    let m;
    while ((m = pattern.exec(originalText)) !== null) {
      const q = m[0];
      const key = q.toLowerCase();
      if (seenVague.has(key)) continue;
      seenVague.add(key);
      vagueFlags.push({
        id: `vague-${vagueFlags.length + 1}`,
        quote: q,
        start: m.index,
        end: m.index + q.length,
        reason
      });
    }
  }

  const riskyTerms = [];
  for (const { pattern, label, reply } of RISKY_TERMS) {
    pattern.lastIndex = 0;
    const m = pattern.exec(originalText);
    if (m) {
      riskyTerms.push({
        id: `risk-${riskyTerms.length + 1}`,
        label,
        quote: m[0],
        start: m.index,
        end: m.index + m[0].length,
        suggestedReply: reply
      });
    }
  }

  const lower = originalText.toLowerCase();
  const checks = PROJECT_MISSING_CHECKS[projectType] || PROJECT_MISSING_CHECKS['web-app'];
  const missingChecks = checks
    .filter((c) => !c.keywords.some((kw) => lower.includes(kw)))
    .map((c) => ({
      id: `miss-${c.id}`,
      title: c.title,
      category: c.category,
      impact: c.impact,
      detail: `Not specified in the client request.`,
      question: c.question
    }));

  return { vagueFlags, riskyTerms, missingChecks };
}

export function computeReadiness(confirmedCount, unclearCount, missingCount, contradictionCount = 0) {
  const total = confirmedCount + unclearCount + missingCount + contradictionCount;
  if (total === 0) {
    return { score: 0, label: 'Not ready', settled: 0, total: 0, explanation: 'No confirmed decisions yet.' };
  }
  const raw = Math.round((confirmedCount / total) * 100);
  const penalty = contradictionCount * 8;
  const score = Math.max(0, Math.min(100, raw - penalty));
  let label = 'Not ready';
  if (score >= 80) label = 'Ready to build';
  else if (score >= 50) label = 'Needs clarification';
  return {
    score,
    label,
    settled: confirmedCount,
    total,
    explanation: `${confirmedCount} of ${total} decisions confirmed${contradictionCount ? ` (-${penalty} for ${contradictionCount} unresolved contradiction${contradictionCount > 1 ? 's' : ''})` : ''}.`
  };
}

export function verifyAndAssemble(originalText, rawAnalysis, projectType, mode = 'ai') {
  const det = runDeterministicChecks(originalText, projectType);

  const verifiedConfirmed = [];
  const verifiedUnclear = [];
  const downgradedCount = { count: 0 };

  for (const item of rawAnalysis.confirmed || []) {
    const loc = locateQuote(originalText, item.quote);
    if (mode === 'ai' && loc) {
      verifiedConfirmed.push({
        id: item.id || `conf-${verifiedConfirmed.length + 1}`,
        title: item.title || 'Confirmed requirement',
        detail: item.detail || loc.quote,
        category: item.category || 'Scope',
        quote: loc.quote,
        start: loc.start,
        end: loc.end
      });
    } else {
      downgradedCount.count += 1;
      verifiedUnclear.push({
        id: `down-${verifiedUnclear.length + 1}`,
        title: item.title || 'Unverified point',
        detail: `${item.detail || ''} (Downgraded: exact client quote was not found verbatim.)`.trim(),
        category: item.category || 'Scope',
        impact: 'medium',
        quote: item.quote || '',
        question: `Could you confirm in writing: ${item.title || item.detail}?`
      });
    }
  }

  for (const item of rawAnalysis.unclear || []) {
    const loc = locateQuote(originalText, item.quote);
    verifiedUnclear.push({
      id: item.id || `unc-${verifiedUnclear.length + 1}`,
      title: item.title || 'Unclear detail',
      detail: item.detail || 'Needs clearer definition.',
      category: item.category || 'Clarity',
      impact: item.impact || 'medium',
      quote: loc ? loc.quote : (item.quote || ''),
      start: loc ? loc.start : null,
      end: loc ? loc.end : null,
      question: item.question || `What specifically do you mean by "${item.quote || item.title}"?`
    });
  }

  // Merge deterministic vague words if not already covered
  const existingQuotes = new Set(verifiedUnclear.map((u) => (u.quote || '').toLowerCase()));
  for (const vf of det.vagueFlags) {
    if (!existingQuotes.has(vf.quote.toLowerCase())) {
      verifiedUnclear.push({
        id: vf.id,
        title: `Clarify "${vf.quote}"`,
        detail: vf.reason,
        category: 'Vague wording',
        impact: 'high',
        quote: vf.quote,
        start: vf.start,
        end: vf.end,
        question: `You mentioned "${vf.quote}" — could you define that concretely (exact date, number, or example)?`
      });
    }
  }

  const missing = [...(rawAnalysis.missing || [])];
  const existingMissTitles = new Set(missing.map((m) => (m.title || '').toLowerCase()));
  for (const mc of det.missingChecks) {
    if (!existingMissTitles.has(mc.title.toLowerCase())) {
      missing.push(mc);
    }
  }

  const contradictions = (rawAnalysis.contradictions || []).filter((c) => {
    const locA = locateQuote(originalText, c.quoteA);
    const locB = locateQuote(originalText, c.quoteB);
    return Boolean(locA && locB);
  });

  // Invariant check: in quick-check mode, confirmed MUST be empty
  const finalConfirmed = mode === 'quick-check' ? [] : verifiedConfirmed;

  const readiness = computeReadiness(
    finalConfirmed.length,
    verifiedUnclear.length,
    missing.length,
    contradictions.length
  );

  // Build questions ordered by impact (high -> medium -> low)
  const impactOrder = { high: 0, medium: 1, low: 2 };
  const questions = [
    ...contradictions.map((c, idx) => ({
      id: `q-con-${idx + 1}`,
      priority: 'high',
      topic: c.title || 'Resolve contradiction',
      question: c.question || `Your message mentions both "${c.quoteA}" and "${c.quoteB}". Which one should we follow?`,
      sourceType: 'contradiction'
    })),
    ...verifiedUnclear.map((u, idx) => ({
      id: `q-unc-${idx + 1}`,
      priority: u.impact || 'medium',
      topic: u.title,
      question: u.question,
      sourceType: 'unclear',
      sourceId: u.id
    })),
    ...missing.map((m, idx) => ({
      id: `q-mis-${idx + 1}`,
      priority: m.impact || 'medium',
      topic: m.title,
      question: m.question,
      sourceType: 'missing',
      sourceId: m.id
    }))
  ].sort((a, b) => (impactOrder[a.priority] ?? 1) - (impactOrder[b.priority] ?? 1));

  // Build strict zero-assumption brief (ONLY confirmed items enter; open fields read TO BE CONFIRMED)
  const findConfirmedByCategory = (cats) =>
    finalConfirmed.filter((c) => cats.some((cat) => (c.category || '').toLowerCase().includes(cat)));

  const brief = {
    title: rawAnalysis.title || 'Untitled Project Brief',
    overview:
      mode === 'quick-check'
        ? 'Offline Quick Check ran without AI. No items are marked Confirmed—review the flagged vague terms and missing decisions below.'
        : rawAnalysis.overview ||
          (finalConfirmed.length
            ? `Project brief grounded in ${finalConfirmed.length} confirmed client requirement(s).`
            : 'No confirmed requirements verified yet—all fields remain TO BE CONFIRMED.'),
    objectives: findConfirmedByCategory(['goal', 'objective', 'scope', 'project', 'feature']),
    deliverables: finalConfirmed.map((c) => ({ id: c.id, title: c.title, detail: c.detail, quote: c.quote, done: false })),
    timeline: findConfirmedByCategory(['timeline', 'date', 'deadline'])[0]?.detail || 'TO BE CONFIRMED',
    budget: findConfirmedByCategory(['budget', 'price', 'cost'])[0]?.detail || 'TO BE CONFIRMED',
    contentOwner: findConfirmedByCategory(['content', 'asset', 'copy', 'photo'])[0]?.detail || 'TO BE CONFIRMED',
    acceptanceCriteria: findConfirmedByCategory(['acceptance', 'done', 'sign-off'])[0]?.detail || 'TO BE CONFIRMED',
    openItems: [...verifiedUnclear.map((u) => u.title), ...missing.map((m) => m.title)]
  };

  return {
    mode,
    projectType,
    originalText,
    downgradedCount: downgradedCount.count,
    readiness,
    confirmed: finalConfirmed,
    unclear: verifiedUnclear,
    missing,
    contradictions,
    riskyTerms: det.riskyTerms,
    questions,
    brief,
    ideas: []
  };
}
