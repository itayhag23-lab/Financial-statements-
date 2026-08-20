import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Share2,
  ArrowRight, Check, Zap, Link2,
  FileSpreadsheet, Upload,
  GraduationCap, TrendingUp, Scale, Droplets,
  Menu, X, Mail, BookOpen, ChevronDown,
  ShieldCheck, Lock, EyeOff, Trash2,
} from 'lucide-react';
import { FONTS } from '../brand/theme';
import { Logo } from '../brand/Logo';
import { capture } from '../lib/analytics';
// Lazy-loaded: the contact form sits in the footer (below the fold) and pulls in
// @emailjs/browser, which has no business in the critical bundle that gates first
// paint. Split it out so the landing page's initial JS is that much lighter on
// mobile; it hydrates in when the user scrolls near it.
const ContactForm = React.lazy(() => import('../components/ContactForm'));

// Detects viewport width for truly responsive inline styles.
// Starts as `false` (desktop) so the first client render matches the
// pre-rendered HTML — the real value is set in the effect right after mount,
// which keeps hydration free of server/client mismatches.
function useIsMobile(bp = 640) {
  const [mob, setMob] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${bp}px)`);
    setMob(mq.matches);
    const fn = e => setMob(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [bp]);
  return mob;
}

// Scroll-reveal wrapper — fades + slides up as element enters the viewport.
function Reveal({ children, delay = 0, style = {}, className = '' }) {
  const ref = React.useRef(null);
  const [vis, setVis] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVis(true); obs.disconnect(); }
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{
      opacity: vis ? 1 : 0,
      transform: vis ? 'translateY(0)' : 'translateY(18px)',
      transition: `opacity 0.6s ease ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      ...style,
    }}>{children}</div>
  );
}

// Counts from 0 to `end` when the element scrolls into view. Renders `end`
// on first paint (not 0) so the prerendered HTML search engines and social
// previews see — and the pre-hydration client render, which must match it —
// carry the real numbers; the client then resets to 0 once mounted so
// visitors still see the count-up.
function CountUp({ end, prefix = '', suffix = '' }) {
  const ref = React.useRef(null);
  const [val, setVal] = React.useState(end);
  const [started, setStarted] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setVal(0);
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setStarted(true); obs.disconnect(); }
    }, { threshold: 0.6 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  React.useEffect(() => {
    if (!started) return;
    const dur = 1400, t0 = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - t0) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(ease * end));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [started, end]);
  return <span ref={ref}>{prefix}{val}{suffix}</span>;
}

// Returns [isHovered, eventProps] for inline-style hover effects.
function useHover() {
  const [hov, setHov] = React.useState(false);
  return [hov, { onMouseEnter: () => setHov(true), onMouseLeave: () => setHov(false) }];
}

// Cycles through a list of strings with a typewriter type-in/erase effect —
// draws the eye to the AI row, which is otherwise static text.
function TypingLine({ lines, typeMs = 38, eraseMs = 22, holdMs = 1800 }) {
  const [i, setI] = React.useState(0);
  const [text, setText] = React.useState('');
  const [phase, setPhase] = React.useState('typing'); // typing | hold | erasing
  React.useEffect(() => {
    const full = lines[i];
    if (phase === 'typing') {
      if (text.length < full.length) {
        const t = setTimeout(() => setText(full.slice(0, text.length + 1)), typeMs);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setPhase('erasing'), holdMs);
      return () => clearTimeout(t);
    }
    if (phase === 'erasing') {
      if (text.length > 0) {
        const t = setTimeout(() => setText(text.slice(0, -1)), eraseMs);
        return () => clearTimeout(t);
      }
      setI((i + 1) % lines.length);
      setPhase('typing');
    }
  }, [text, phase, i, lines, typeMs, eraseMs, holdMs]);
  return (
    <>"{text}<span style={{ opacity: 0.6 }}>|</span>"</>
  );
}

// ── Palette — clean neutral base, one emerald accent. Dark is reserved for
// the product mock interior and the single closing block. ──────────────────
const P = {
  bg:         '#FFFFFF',
  bgSoft:     '#F7F8FA',   // warm-cool gray for alternate sections
  bgMint:     '#EFFBF5',   // very light emerald wash (free panel)
  border:     '#E5E7EB',
  borderFaint:'#EEF0F3',
  ink:        '#0F172A',
  ink2:       '#334155',
  muted:      '#64748B',
  faint:      '#94A3B8',
  accent:     '#10B981',   // bright emerald — only on dark surfaces
  accentMid:  '#059669',   // hover states
  accentDeep: '#047857',   // buttons / accent text on light (AA-safe)
  accentSoft: '#ECFDF5',
  dark:       '#0B101B',   // closing block
  bgDark:     '#070D1A',   // product mock chrome
  bgDarkCard: '#0F172A',
  bgDarkAlt:  '#1C2333',
  borderDark: 'rgba(255,255,255,0.08)',
  blue:       '#3B82F6',
  amber:      '#F59E0B',
  red:        '#EF4444',
};

const maxW = { maxWidth: 1240, marginLeft: 'auto', marginRight: 'auto' };
const disp = { fontFamily: FONTS.display };
const body = { fontFamily: FONTS.body };
const mono = { fontFamily: FONTS.num };

// Pill CTA used across the page. `tone`: 'primary' (emerald), 'ghost' (light
// outline on white), 'inverse' (white pill on the dark closing block).
function PillLink({ to, href, onClick, tone = 'primary', size = 'md', children }) {
  const [hov, hp] = useHover();
  const pad = size === 'lg' ? '16px 34px' : '13px 26px';
  const fs = size === 'lg' ? 16 : 15;
  const tones = {
    primary: {
      color: '#FFFFFF', background: hov ? P.accentMid : P.accentDeep,
      boxShadow: hov ? '0 10px 24px -8px rgba(4,120,87,0.45)' : '0 1px 2px rgba(15,23,42,0.08)',
    },
    ghost: {
      color: P.ink, background: hov ? P.bgSoft : P.bg,
      border: `1px solid ${P.border}`,
      boxShadow: hov ? '0 6px 16px -8px rgba(15,23,42,0.15)' : 'none',
    },
    inverse: {
      color: P.ink, background: hov ? '#F1F5F9' : '#FFFFFF',
      boxShadow: hov ? '0 12px 28px -10px rgba(0,0,0,0.5)' : '0 1px 2px rgba(0,0,0,0.2)',
    },
  };
  const style = {
    ...body, fontSize: fs, fontWeight: 600, padding: pad, borderRadius: 999,
    textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8,
    transform: hov ? 'translateY(-1px)' : 'translateY(0)',
    transition: 'transform 160ms ease, box-shadow 160ms ease, background 160ms ease',
    ...tones[tone],
  };
  if (to) return <Link to={to} onClick={onClick} {...hp} style={style}>{children}</Link>;
  return <a href={href} onClick={onClick} {...hp} style={style}>{children}</a>;
}

// ── Sparkline ───────────────────────────────────────────────────────────────
function Spark({ data, color, w = 56, h = 24 }) {
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── High-fidelity dashboard mock — dark app window presented as a product
// screenshot on the light hero (neutral shadow, no glow). ───────────────────
function DashboardMock({ mob = false }) {
  const periods   = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const revenue   = [840, 920, 1050, 1180, 1340, 1520];
  const netIncome = [92, 128, 158, 201, 254, 320];
  const cw = 380, ch = 68, maxR = 1600, maxN = 340;
  const revPts = revenue.map((v, i) => `${(i / (revenue.length - 1)) * cw},${ch - (v / maxR) * ch}`).join(' ');
  const revArea = `0,${ch} ${revPts} ${cw},${ch}`;
  const niPts  = netIncome.map((v, i) => `${(i / (netIncome.length - 1)) * cw},${ch - (v / maxN) * ch}`).join(' ');

  const kpis = [
    { label: 'ARR',           value: '$7.85M', change: '↑18.2%', spk: [680,710,760,820,890,970,1050], sc: P.accent },
    { label: 'EBITDA Margin', value: '17.1%',  change: '↑3.0 pp', spk: [12.1,13.4,14.2,15.1,15.8,16.2,17.1], sc: P.blue },
    { label: 'Net Income',    value: '$891K',  change: '↑24.7%', spk: [74,93,114,144,178,228,305], sc: P.accent },
    { label: 'Cash Runway',   value: '34 mo',  change: 'Healthy', spk: [28,29,30,31,33,34,34], sc: P.amber },
  ];

  const rows = [
    { label: 'Revenue',              q: ['$840K','$920K','$1,050K','$1,180K'], bold: true,  accent: P.accent },
    { label: '  Cost of Revenue',    q: ['($336K)','($368K)','($420K)','($472K)'], bold: false, accent: null },
    { label: 'Gross Profit',         q: ['$504K','$552K','$630K','$708K'],   bold: true,  accent: P.accent },
    { label: '  Operating Expenses', q: ['($399K)','($414K)','($459K)','($498K)'], bold: false, accent: null },
    { label: 'EBITDA',               q: ['$105K','$138K','$171K','$210K'],   bold: true,  accent: P.accent },
    { label: 'Net Income',           q: ['$92K','$128K','$158K','$201K'],    bold: true,  accent: P.blue },
  ];

  return (
    <div className="koala-mock" style={{
      background: P.bgDarkCard,
      borderRadius: 16,
      overflow: 'hidden',
      border: '1px solid rgba(15,23,42,0.1)',
      boxShadow: '0 40px 90px -28px rgba(15,23,42,0.35), 0 12px 32px -16px rgba(15,23,42,0.18)',
      width: '100%',
      textAlign: 'left',
    }}>
      {/* macOS title bar */}
      <div style={{ background: P.bgDark, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: `1px solid ${P.borderDark}` }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#FF5F57' }} />
          <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#FEBC2E' }} />
          <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#28C840' }} />
        </div>
        <div style={{ ...body, fontSize: mob ? 10.5 : 12, color: '#94A3B8', marginLeft: 8, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {mob ? 'Acme Corp · FY 2025-26' : 'Acme Corp · Financial Model · FY 2025-2026'}
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          {['Base', 'Optimistic', 'Stress'].map((s, i) => (
            <span key={s} style={{ ...body, fontSize: 10, padding: '3px 9px', borderRadius: 5, background: i === 0 ? P.accent : 'rgba(255,255,255,0.07)', color: i === 0 ? P.bgDark : '#94A3B8', fontWeight: i === 0 ? 700 : 400, cursor: 'default' }}>{s}</span>
          ))}
        </div>
      </div>

      {/* Tab bar — scrolls horizontally on phones rather than wrapping */}
      <div className="koala-hscroll" style={{ background: 'rgba(255,255,255,0.02)', padding: `0 ${mob ? 12 : 18}px`, display: 'flex', borderBottom: `1px solid ${P.borderDark}`, overflowX: mob ? 'auto' : 'visible' }}>
        {['Income Statement', 'Cash Flow', 'Balance Sheet', 'Analytics'].map((t, i) => (
          <div key={t} style={{ ...body, fontSize: mob ? 11.5 : 12, padding: mob ? '10px 10px' : '10px 14px', color: i === 0 ? P.accent : '#94A3B8', fontWeight: i === 0 ? 600 : 400, borderBottom: `2px solid ${i === 0 ? P.accent : 'transparent'}`, cursor: 'default', whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>

      {/* KPI tiles — 4-up on desktop, 2x2 on phones */}
      <div style={{ display: 'grid', gridTemplateColumns: mob ? 'repeat(2,1fr)' : 'repeat(4,1fr)', borderBottom: `1px solid ${P.borderDark}` }}>
        {kpis.map(({ label, value, change, spk, sc }, i) => (
          <div key={label} style={{
            padding: mob ? '11px 13px' : '13px 16px',
            borderRight: mob ? (i % 2 === 0 ? `1px solid ${P.borderDark}` : 'none') : (i < 3 ? `1px solid ${P.borderDark}` : 'none'),
            borderTop: mob && i >= 2 ? `1px solid ${P.borderDark}` : 'none',
          }}>
            <div style={{ ...body, fontSize: 9.5, color: '#94A3B8', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <div style={{ ...mono, fontSize: 18, fontWeight: 600, color: '#F1F5F9', letterSpacing: '-0.02em' }}>{value}</div>
                <div style={{ ...body, fontSize: 10.5, color: sc, marginTop: 2 }}>{change}</div>
              </div>
              <Spark data={spk} color={sc} />
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div style={{ padding: '12px 18px 8px', borderBottom: `1px solid ${P.borderDark}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ ...body, fontSize: 11, color: '#94A3B8' }}>Revenue & Net Income · H1 2025</div>
          <div style={{ display: 'flex', gap: 12 }}>
            {[[P.accent, 'Revenue'], [P.blue, 'Net Income']].map(([c, l]) => (
              <span key={l} style={{ ...body, fontSize: 10, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 12, height: 2, background: c, display: 'inline-block', borderRadius: 1 }} />{l}
              </span>
            ))}
          </div>
        </div>
        <svg width="100%" viewBox={`0 0 ${cw} ${ch}`} preserveAspectRatio="none" style={{ display: 'block', height: 64 }}>
          <defs>
            <linearGradient id="dg-rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={P.accent} stopOpacity="0.3" />
              <stop offset="100%" stopColor={P.accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={revArea} fill="url(#dg-rev)" />
          <polyline points={revPts} fill="none" stroke={P.accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={niPts}  fill="none" stroke={P.blue}   strokeWidth="1.4" strokeDasharray="4,3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          {periods.map(p => <span key={p} style={{ ...body, fontSize: 9.5, color: '#94A3B8' }}>{p}</span>)}
        </div>
      </div>

      {/* Data table — swipes horizontally on phones instead of being dropped */}
      <div className="koala-hscroll" style={{ overflowX: mob ? 'auto' : 'visible' }}>
        <div style={{ minWidth: mob ? 460 : 0 }}>
          <div style={{ display: 'flex', padding: '7px 18px', background: 'rgba(255,255,255,0.02)', borderBottom: `1px solid ${P.borderDark}` }}>
            <div style={{ flex: 1, ...body, fontSize: 9.5, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Line item</div>
            {['Q1 25', 'Q2 25', 'Q3 25', 'Q4 25'].map(q => <div key={q} style={{ width: 78, flexShrink: 0, textAlign: 'right', ...body, fontSize: 9.5, color: '#94A3B8', letterSpacing: '0.05em' }}>{q}</div>)}
          </div>
          {rows.map(({ label, q, bold, accent: rowAccent }) => (
            <div key={label} style={{ display: 'flex', padding: `${bold ? 7 : 5}px 18px`, background: bold ? 'rgba(255,255,255,0.02)' : 'transparent', borderBottom: `1px solid ${P.borderDark}` }}>
              <div style={{ flex: 1, ...body, fontSize: 11, whiteSpace: 'nowrap', color: bold ? (rowAccent === P.blue ? P.blue : rowAccent ? P.accent : '#94A3B8') : '#94A3B8', fontWeight: bold ? 600 : 400 }}>{label}</div>
              {q.map((v, vi) => (
                <div key={vi} style={{ width: 78, flexShrink: 0, textAlign: 'right', ...mono, fontSize: 11, color: v.startsWith('(') ? P.red : bold ? (rowAccent === P.blue ? P.blue : rowAccent ? P.accent : '#F1F5F9') : '#94A3B8', fontWeight: bold ? 600 : 400 }}>{v}</div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* AI bar */}
      <div style={{ padding: '11px 18px', background: 'rgba(16,185,129,0.06)', borderTop: `1px solid rgba(16,185,129,0.14)`, display: 'flex', alignItems: 'center', gap: 9 }}>
        <span style={{ width: 20, height: 20, borderRadius: '50%', background: P.accent, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ ...body, fontSize: 10, fontWeight: 800, color: P.bgDark }}>AI</span>
        </span>
        <span style={{ ...body, fontSize: 11, color: '#94A3B8', fontStyle: 'italic', flex: 1 }}>
          <TypingLine lines={[
            'What if headcount increases 30% in Q3?',
            'What if we raise prices 10%?',
            'What if CAC drops by 20%?',
          ]} />
        </span>
        <span style={{ ...body, fontSize: 11, color: P.accent, fontWeight: 600, cursor: 'default', whiteSpace: 'nowrap' }}>Ask AI →</span>
      </div>
    </div>
  );
}

// ── Interop — only capabilities the app actually ships: Excel export, CSV
// import, and a live shareable report link. No fabricated SaaS integrations. ──
const INTEROP = [
  { icon: FileSpreadsheet, title: 'Export to Excel',
    body: 'Download any model as a fully formatted spreadsheet: every statement and period, in one click.' },
  { icon: Upload, title: 'Import your numbers',
    body: 'Export a CSV from Excel, Google Sheets, or your accounting tool and Koala builds an editable model around it.' },
  { icon: Share2, title: 'Share a live link',
    body: 'Send investors an interactive report they can explore themselves, not a dead PDF or email attachment.' },
];

// Simple open column — no box, no border. Icon chip + title + text.
function InteropItem({ icon: Icon, title, body: text, mob }) {
  return (
    <div style={{ textAlign: mob ? 'center' : 'left' }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: P.accentSoft, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
        <Icon size={20} color={P.accentDeep} />
      </div>
      <div style={{ ...disp, fontSize: 17, fontWeight: 700, color: P.ink, letterSpacing: '-0.01em', marginBottom: 8 }}>{title}</div>
      <div style={{ ...body, fontSize: 15, lineHeight: 1.6, color: P.muted }}>{text}</div>
    </div>
  );
}

// ── Feature visuals — each one illustrates its specific capability with real
// numbers/UI moments instead of a generic icon-in-a-square. ───────────────
// Transparent, vertically-centered wrapper. The FeatureCard provides the
// fixed-height tinted "preview" zone these sit inside, so every card's visual
// occupies the same vertical space and all the titles line up.
function VisualFrame({ children }) {
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      {children}
    </div>
  );
}

function AssumptionVisual() {
  const tags = [['Revenue growth', '8.5%/mo'], ['Gross margin', '72%'], ['Opex ratio', '41%']];
  return (
    <VisualFrame>
      <div style={{ ...mono, fontSize: 12, color: P.ink2, background: P.bg, border: `1px solid ${P.border}`, borderRadius: 8, padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 5 }}>
        <span>&ldquo;B2B SaaS, $30K MRR, 18mo runway&rdquo;</span>
        <span style={{ width: 1, height: 13, background: P.accentDeep, display: 'inline-block', animation: 'caretBlink 1s step-end infinite', flexShrink: 0 }} />
      </div>
      <div style={{ ...body, fontSize: 12, color: P.faint, textAlign: 'center', margin: '8px 0' }}>↓ AI extracts</div>
      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
        {tags.map(([k, v]) => (
          <span key={k} style={{ ...body, fontSize: 11.5, color: P.accentDeep, background: P.accentSoft, borderRadius: 7, padding: '5px 10px' }}>
            {k} <b style={mono}>{v}</b>
          </span>
        ))}
      </div>
    </VisualFrame>
  );
}

function ScenarioFanVisual() {
  const w = 220, h = 84, x0 = 8, y0 = 42;
  const lines = [
    { to: [w - 8, 12], color: P.blue,      dash: '4,3', label: 'Optimistic' },
    { to: [w - 8, 42], color: P.accentMid, dash: '0',   label: 'Base' },
    { to: [w - 8, 68], color: P.amber,     dash: '4,3', label: 'Stress' },
  ];
  return (
    <VisualFrame>
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
        <circle cx={x0} cy={y0} r="2.5" fill={P.ink2} />
        {lines.map((l) => (
          <path key={l.label} d={`M ${x0} ${y0} Q ${w * 0.45} ${y0}, ${l.to[0]} ${l.to[1]}`} fill="none" stroke={l.color} strokeWidth="2" strokeDasharray={l.dash} strokeLinecap="round" />
        ))}
      </svg>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 4, flexWrap: 'wrap' }}>
        {lines.map((l) => (
          <span key={l.label} style={{ ...body, fontSize: 10.5, color: P.muted, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 2, background: l.color, display: 'inline-block', borderRadius: 1 }} />{l.label}
          </span>
        ))}
      </div>
    </VisualFrame>
  );
}

function LinkageFlowVisual() {
  const steps = ['Income Statement', 'Cash Flow', 'Balance Sheet'];
  return (
    <VisualFrame>
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: P.bg, border: `1px solid ${P.border}`, borderRadius: 8, padding: '7px 12px' }}>
            <span style={{ ...body, fontSize: 12, color: P.ink2 }}>{s}</span>
            <span style={{ ...mono, fontSize: 11.5, color: P.accentDeep, fontWeight: 700 }}>$201K</span>
          </div>
          {i < steps.length - 1 && <div style={{ width: 1, height: 9, background: P.accentMid, marginLeft: 16 }} />}
        </React.Fragment>
      ))}
    </VisualFrame>
  );
}

function BenchmarkVisual() {
  const rows = [
    { label: 'Your gross margin', value: 72, color: P.accentMid },
    { label: 'Industry median',   value: 64, color: '#CBD5E1' },
  ];
  return (
    <VisualFrame>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
        {rows.map((r) => (
          <div key={r.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <span style={{ ...body, fontSize: 11.5, color: P.muted }}>{r.label}</span>
              <span style={{ ...mono, fontSize: 11.5, color: P.ink2, fontWeight: 700 }}>{r.value}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 4, background: '#E9EDF2', overflow: 'hidden' }}>
              <div style={{ width: `${r.value}%`, height: '100%', background: r.color, borderRadius: 4 }} />
            </div>
          </div>
        ))}
      </div>
    </VisualFrame>
  );
}

function WhatIfDiffVisual() {
  const deltas = [['Opex', '+$42K', true], ['Net Income', '-$18K', true], ['Cash runway', '-3 mo', true]];
  return (
    <VisualFrame>
      <div style={{ ...body, fontSize: 12.5, color: P.ink2, fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{ ...body, fontSize: 10, fontWeight: 800, color: '#fff', background: P.ink, borderRadius: 5, padding: '2px 6px', fontStyle: 'normal', flexShrink: 0 }}>AI</span>
        &ldquo;What if headcount grows 30% in Q3?&rdquo;
      </div>
      <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
        {deltas.map(([k, v, bad]) => (
          <div key={k}>
            <div style={{ ...body, fontSize: 10.5, color: P.faint, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k}</div>
            <div style={{ ...mono, fontSize: 14, fontWeight: 700, color: bad ? P.red : P.accentDeep }}>{v}</div>
          </div>
        ))}
      </div>
    </VisualFrame>
  );
}

function LiveReportVisual() {
  return (
    <VisualFrame>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, background: P.bg, border: `1px solid ${P.border}`, borderRadius: 8, padding: '9px 12px' }}>
        <Link2 size={13} color={P.muted} style={{ flexShrink: 0 }} />
        <span style={{ ...mono, fontSize: 11.5, color: P.ink2, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>koala.app/r/acme-fy26</span>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: P.accentMid, animation: 'livePulse 1.6s ease-in-out infinite', flexShrink: 0 }} />
      </div>
    </VisualFrame>
  );
}

// ── Feature card — uniform grid, one card per capability. No two cards
// share a visual idiom. ──────────────────────────────────────────────────
const FEATURES = [
  { title: 'AI-Driven Assumption Engine', tag: 'Exclusive', visual: <AssumptionVisual />,
    body: 'Describe your business in plain English. Our AI generates a validated, sector-calibrated 3-statement model with realistic assumptions. No spreadsheet, no accounting data required.' },
  { title: 'Dynamic Multi-Scenario Architecture', tag: null, visual: <ScenarioFanVisual />,
    body: 'Base, Optimistic, and Stress scenarios run simultaneously and stay fully linked. Pressure-test your downside without rebuilding: toggle and compare in real time.' },
  { title: 'Conversational What-If Analysis', tag: null, visual: <WhatIfDiffVisual />,
    body: '"What if we expand headcount 30% in Q3?" The AI proposes exact line-item changes with a diff preview. Apply or discard, with full undo history included.' },
  { title: 'Automated 3-Statement Integration', tag: null, visual: <LinkageFlowVisual />,
    body: 'Every assumption flows automatically through Income Statement → Cash Flow → Balance Sheet. No manual reconciliation, no broken links, no version chaos.' },
  { title: 'Investor-Ready Live Reports', tag: null, visual: <LiveReportVisual />,
    body: 'Share a live, interactive report, not a dead PDF. Your investors and board explore the numbers themselves, drilldown and all. One-click pitch one-pager included.' },
  { title: 'Institutional Benchmarking', tag: null, visual: <BenchmarkVisual />,
    body: 'Compare your margins, growth rates, and unit economics against sector data across 17+ industries. Anchor your plan in reality before walking into the boardroom.' },
];

function FeatureCard({ title, body: text, tag, visual, mob }) {
  const [hov, hp] = useHover();
  return (
    <div {...hp} style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: P.bg, borderRadius: 16, overflow: 'hidden', position: 'relative',
      border: `1px solid ${hov ? '#D7DCE3' : P.borderFaint}`,
      boxShadow: hov ? '0 18px 40px -22px rgba(15,23,42,0.22)' : '0 1px 2px rgba(15,23,42,0.04)',
      transition: 'box-shadow 220ms, border-color 220ms',
    }}>
      {/* fixed-height preview zone — same across every card, tints on hover */}
      <div style={{
        height: mob ? 150 : 168, padding: '16px 22px',
        background: hov ? P.accentSoft : P.bgSoft,
        borderBottom: `1px solid ${P.borderFaint}`,
        display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden',
        transition: 'background 220ms',
      }}>
        {visual}
      </div>
      {/* copy — flexes to fill, so all cards end at the same height */}
      <div style={{ padding: mob ? '20px 22px 22px' : '24px 26px 28px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <h3 style={{ ...disp, fontSize: 18, fontWeight: 700, color: P.ink, letterSpacing: '-0.015em', margin: 0 }}>{title}</h3>
          {tag && (
            <span style={{ ...body, fontSize: 9.5, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: P.accentDeep, background: P.accentSoft, padding: '3px 8px', borderRadius: 20, flexShrink: 0, whiteSpace: 'nowrap' }}>{tag}</span>
          )}
        </div>
        <p style={{ ...body, fontSize: 15, lineHeight: 1.65, color: P.muted, margin: 0 }}>{text}</p>
      </div>
    </div>
  );
}

// ── FAQ — the objections most likely to stall a signup for a product that
// asks people to hand over their financials to an AI. ──────────────────────
const FAQ_ITEMS = [
  { q: 'How much does Koala cost?',
    a: 'Building, saving, sharing and exporting models is free forever — unlimited models, all three statements, scenarios, benchmarks and Excel export, with no credit card. Koala Pro ($9/month, cancel anytime) only adds unlimited AI: you start with free AI credits to try the assumption engine first.' },
  { q: "Is the AI's output accurate?",
    a: "The AI seeds your model with sector-calibrated assumptions based on the business description you give it, not a guess pulled from thin air. It's a fast, reasonable starting point, not a substitute for your own judgment: every number is fully editable, and the model stays a normal spreadsheet-style model underneath." },
  { q: 'Can I edit assumptions the AI got wrong?',
    a: "Yes, every cell and every assumption. Nothing is locked. You can override any line by hand, or describe the change in plain English and let the AI apply it with a diff preview before it touches your model." },
  { q: 'Do investors accept AI-built models?',
    a: 'Investors care about the numbers and the reasoning behind them, not which tool built the spreadsheet. Koala models are fully-linked, standard 3-statement models you can inspect line by line, export to Excel, or share as a live report — the same format investors already expect.' },
];

function FaqItem({ q, a }) {
  return (
    <details className="koala-faq" style={{ borderBottom: `1px solid ${P.border}`, padding: '18px 0' }}>
      <summary style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, cursor: 'pointer', listStyle: 'none', ...disp, fontSize: 16.5, fontWeight: 700, color: P.ink, letterSpacing: '-0.01em' }}>
        {q}
        <ChevronDown size={18} color={P.muted} className="koala-faq-chev" style={{ flexShrink: 0, transition: 'transform 200ms ease' }} />
      </summary>
      <p style={{ ...body, fontSize: 15, lineHeight: 1.65, color: P.muted, margin: '12px 0 0' }}>{a}</p>
    </details>
  );
}

// Mid-page conversion break. The page used to run hero \u2192 features \u2192 how it
// works \u2192 learn with no way in, so a visitor who was sold halfway down had to
// scroll back to the nav. Each major section now ends with one of these.
function SectionCTA({ label, location, note, mob, tone = 'primary' }) {
  return (
    <Reveal delay={160} style={{ textAlign: 'center', marginTop: mob ? 40 : 60 }}>
      <PillLink to="/auth?mode=signup" tone={tone} size={mob ? 'md' : 'lg'} onClick={() => capture('cta_click', { location })}>
        {label} <ArrowRight size={17} />
      </PillLink>
      {note && (
        <div style={{ marginTop: 14, ...body, fontSize: 13.5, color: P.muted }}>{note}</div>
      )}
    </Reveal>
  );
}

// ── Security ─ the objection that actually stalls a signup here is not price,
// it is "am I handing my company's most sensitive numbers to an AI?". Every
// claim below is backed by the implementation: row-level security in
// supabase-setup.sql, the TLS/HSTS headers in vercel.json, the cascading
// account deletion in api/delete-account.js, and the 90-day share expiry.
// Deliberately no absolute "only you can ever see this" claim — a share link
// is readable by anyone holding the id, which is the point of sharing.
const SECURITY_POINTS = [
  { icon: Lock, title: 'Isolated per account',
    body: 'Row-level security in the database means no other user can read your models — not through the app, not through a direct API call.' },
  { icon: ShieldCheck, title: 'Encrypted end to end',
    body: 'Encrypted in transit over TLS and at rest. Authentication is handled by Supabase, which is SOC 2 Type II certified.' },
  { icon: EyeOff, title: 'Never used to train AI',
    body: 'Your model content is never used to train AI models, never sold, and never shared. It is your data, not our training set.' },
  { icon: Trash2, title: 'Yours to delete',
    body: 'Delete your account and every model and share link goes with it. Share links you create expire automatically after 90 days.' },
];

// ── Main ─────────────────────────────────────────────────────────────────
// Links shared by the desktop nav row and the mobile sheet, so the two can
// never drift apart.
const NAV_LINKS = [
  { label: 'Features',    hash: '#features' },
  { label: 'Templates',   to: '/templates' },
  { label: 'Calculators', to: '/tools' },
  { label: 'Learn',       to: '/learn' },
  { label: 'Security',    hash: '#security' },
  { label: 'Contact',     hash: '#contact' },
];

export default function LandingPage() {
  const mob = useIsMobile(640);   // phone
  const tab = useIsMobile(860);   // tablet/collapse-2col
  const [menuOpen, setMenuOpen] = React.useState(false);

  const sp = mob ? '20px' : '40px';          // side padding
  const vp = mob ? '72px' : '140px';         // vertical rhythm between sections

  // Close the mobile sheet if the viewport grows back to desktop, otherwise it
  // stays mounted invisibly and traps focus.
  React.useEffect(() => { if (!mob) setMenuOpen(false); }, [mob]);

  // Lock body scroll while the sheet is open.
  React.useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [menuOpen]);

  // Scrolls to the section named by the URL hash on landing (e.g. arriving
  // from /privacy via "/#contact") — React Router doesn't do this natively.
  // Guarded: an OAuth redirect (or any stray fragment) can leave a hash that
  // isn't a valid CSS selector, e.g. "#access_token=...", which would throw
  // out of querySelector and — with no error boundary above this page — take
  // hydration down with it.
  React.useEffect(() => {
    if (window.location.hash) {
      try {
        const el = document.querySelector(window.location.hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch {}
    }
  }, []);

  return (
    <div className="koala-page" style={{ background: P.bg, minHeight: '100vh', ...body, color: P.ink, overflowX: 'hidden' }}>
      <style>{`
        @keyframes caretBlink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
        @keyframes livePulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(5,150,105,0.4); }
          60%      { box-shadow: 0 0 0 5px rgba(5,150,105,0); }
        }
      `}</style>

      {/* NAV */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', borderBottom: `1px solid ${P.borderFaint}` }}>
        <div style={{ ...maxW, padding: `${mob ? 12 : 16}px ${sp}`, display: 'flex', alignItems: 'center', gap: mob ? 12 : 36 }}>
          <Logo size={mob ? 30 : 38} />
          <nav style={{ display: mob ? 'none' : 'flex', alignItems: 'center', gap: 22, flex: 1 }}>
            {NAV_LINKS.map(({ label, to, hash, accent }) => {
              const st = { ...body, fontSize: 15, fontWeight: accent ? 600 : 500, color: accent ? P.accentDeep : P.ink2, textDecoration: 'none' };
              return to
                ? <Link key={label} to={to} style={st}>{label}</Link>
                : <a key={label} href={hash} style={st}>{label}</a>;
            })}
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: mob ? 8 : 14, marginLeft: 'auto' }}>
            {!mob && <Link to="/auth" style={{ ...body, fontSize: 15, fontWeight: 500, color: P.ink2, textDecoration: 'none', padding: '8px 12px' }}>Log in</Link>}
            <Link to="/auth?mode=signup" onClick={() => capture('cta_click', { location: 'nav' })} style={{ ...body, fontSize: mob ? 13.5 : 15, fontWeight: 600, color: '#fff', background: P.ink, padding: mob ? '10px 18px' : '10px 22px', borderRadius: 999, textDecoration: 'none' }}>Get started</Link>
            {mob && (
              <button
                type="button"
                onClick={() => setMenuOpen(v => !v)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                style={{ background: 'none', border: `1px solid ${P.border}`, borderRadius: 10, padding: 9, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: P.ink, cursor: 'pointer' }}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile menu sheet — the nav links above are display:none on phones,
            so without this the whole site (Templates, Calculators, Learn,
            Pricing, Contact) is unreachable from a phone. */}
        {mob && menuOpen && (
          <nav
            id="mobile-menu"
            style={{ borderTop: `1px solid ${P.borderFaint}`, background: '#fff', padding: `8px ${sp} 16px`, maxHeight: 'calc(100vh - 60px)', overflowY: 'auto' }}
          >
            {NAV_LINKS.map(({ label, to, hash, accent }) => {
              const st = {
                ...body, display: 'block', fontSize: 16, fontWeight: accent ? 600 : 500,
                color: accent ? P.accentDeep : P.ink, textDecoration: 'none',
                padding: '14px 2px', borderBottom: `1px solid ${P.borderFaint}`,
              };
              return to
                ? <Link key={label} to={to} style={st} onClick={() => setMenuOpen(false)}>{label}</Link>
                : <a key={label} href={hash} style={st} onClick={() => setMenuOpen(false)}>{label}</a>;
            })}
            <Link
              to="/auth"
              onClick={() => setMenuOpen(false)}
              style={{ ...body, display: 'block', fontSize: 16, fontWeight: 500, color: P.ink, textDecoration: 'none', padding: '14px 2px' }}
            >
              Log in
            </Link>
          </nav>
        )}
      </header>

      <main id="main-content">

      {/* HERO — centered pitch, spanning the page. The product mock and the
          four key numbers sit together right below it as one connected unit,
          so the mock never reads as a context-less rectangle. */}
      <section style={{ background: 'linear-gradient(180deg, #F0FBF6 0%, #FFFFFF 46%)', position: 'relative' }}>
        <div style={{ ...maxW, padding: `${mob ? '72px' : '128px'} ${sp} 0`, textAlign: 'center' }}>
          <h1 style={{ ...disp, fontSize: mob ? 'clamp(30px, 8.2vw, 38px)' : 'clamp(42px, 4.9vw, 70px)', fontWeight: 800, lineHeight: mob ? 1.12 : 1.06, letterSpacing: '-0.035em', color: P.ink, margin: '0 auto', maxWidth: 1000, textWrap: 'balance' }}>
            {/* The hard break sets the two-line rhythm on desktop. On a phone
                the first line no longer fits, and forcing it strands "model"
                alone — so the phone lets it reflow and balance instead. */}
            The 3-statement model{mob ? ' ' : <br />}
            <span style={{ color: P.accentDeep }}>investors ask for — in 60 seconds.</span>
          </h1>
          <p style={{ ...body, fontSize: mob ? 16 : 19, lineHeight: 1.65, color: P.muted, margin: `${mob ? 18 : 26}px auto 0`, maxWidth: 620 }}>
            Describe your business in plain English. Koala builds it, links it, stress-tests it across three scenarios, and explains every number back to you.
          </p>
          <div style={{ display: 'flex', gap: 14, marginTop: mob ? 26 : 36, justifyContent: 'center', flexWrap: 'wrap' }}>
            <PillLink to="/auth?mode=signup" size={mob ? 'md' : 'lg'} onClick={() => capture('cta_click', { location: 'hero_primary' })}>
              Build your model free <ArrowRight size={17} />
            </PillLink>
            <PillLink href="#how" tone="ghost" size={mob ? 'md' : 'lg'} onClick={() => capture('cta_click', { location: 'hero_secondary' })}>
              See how it works
            </PillLink>
          </div>
          <div style={{ display: 'flex', gap: mob ? 14 : 26, marginTop: mob ? 20 : 26, justifyContent: 'center', flexWrap: 'wrap' }}>
            {['Under 60 seconds to first model', 'Every line explained', 'No credit card'].map((t) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, ...body, fontSize: mob ? 12.5 : 14, color: P.muted }}>
                <Check size={14} color={P.accentDeep} />{t}
              </div>
            ))}
          </div>

          {/* Product mock + the four key numbers, grouped as one unit. */}
          <div style={{ maxWidth: 880, margin: `${mob ? 40 : 68}px auto 0` }}>
            <DashboardMock mob={mob} />
            <div style={{
              marginTop: 20,
              background: P.bg, border: `1px solid ${P.border}`, borderRadius: 16, overflow: 'hidden',
              boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 24px 48px -30px rgba(15,23,42,0.18)',
              display: 'grid', gridTemplateColumns: mob ? '1fr 1fr' : 'repeat(4, 1fr)',
            }}>
              {[
                { end: 60,  prefix: '< ', suffix: 's', label: 'From description to first model' },
                { end: 3,   prefix: '',   suffix: '',  label: 'Live scenarios per model' },
                { end: 17,  prefix: '',   suffix: '+', label: 'Industry benchmarks built in' },
                { end: 100, prefix: '',   suffix: '%', label: 'Statements auto-linked' },
              ].map(({ end, prefix, suffix, label }, i) => (
                <div key={label} style={{
                  padding: mob ? '20px 14px' : '24px 18px',
                  borderLeft: (!mob && i > 0) || (mob && i % 2 === 1) ? `1px solid ${P.border}` : 'none',
                  borderTop: (mob && i >= 2) ? `1px solid ${P.border}` : 'none',
                }}>
                  <div style={{ ...disp, fontSize: mob ? 26 : 34, fontWeight: 800, color: P.ink, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>
                    <CountUp end={end} prefix={prefix} suffix={suffix} />
                  </div>
                  <div style={{ ...body, fontSize: mob ? 12 : 13, color: P.muted, marginTop: 5, lineHeight: 1.4 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* INTEROP — open three-column row, no boxes. */}
      <div style={{ ...maxW, padding: `${vp} ${sp} 0` }}>
        <div style={{ display: 'grid', gridTemplateColumns: mob ? '1fr' : 'repeat(3, 1fr)', gap: mob ? 36 : 56, maxWidth: 1040, margin: '0 auto' }}>
          {INTEROP.map((it) => (
            <InteropItem key={it.title} {...it} mob={mob} />
          ))}
        </div>
      </div>

      {/* FEATURES — soft gray canvas, white cards. Light-on-light shift needs
          no border or gradient; spacing does the separating. */}
      <section id="features" style={{ background: P.bgSoft, marginTop: mob ? 72 : 140, padding: `${vp} 0` }}>
        <div style={{ ...maxW, padding: `0 ${sp}` }}>
          <Reveal style={{ maxWidth: 820, margin: `0 auto ${mob ? '40px' : '72px'}`, textAlign: 'center' }}>
            <h2 style={{ ...disp, fontSize: mob ? 'clamp(26px, 7vw, 32px)' : 'clamp(30px, 3.2vw, 44px)', fontWeight: 800, color: P.ink, margin: '0 0 18px', letterSpacing: '-0.03em', lineHeight: 1.12 }}>
              Everything the big tools do,{mob ? ' ' : <br />}plus the things they can't.
            </h2>
            <p style={{ ...body, fontSize: mob ? 15 : 17, lineHeight: 1.65, color: P.muted, margin: 0 }}>
              Legacy reporting platforms work only after you have historical data. Koala lets you build, project, and stress-test from day one.
            </p>
          </Reveal>
          <Reveal delay={120} style={{ display: 'grid', gridTemplateColumns: mob ? '1fr' : 'repeat(3, 1fr)', gap: mob ? 16 : 24 }}>
            {FEATURES.map((f) => <FeatureCard key={f.title} {...f} mob={mob} />)}
          </Reveal>
          <SectionCTA label="Build your model free" location="features_cta" note="No credit card required" mob={mob} />
        </div>
      </section>

      {/* HOW IT WORKS — light, numbered columns. */}
      <section id="how" style={{ padding: `${vp} 0 0` }}>
        <div style={{ ...maxW, padding: `0 ${sp}` }}>
          <Reveal style={{ maxWidth: 680, margin: `0 auto ${mob ? '40px' : '72px'}`, textAlign: 'center' }}>
            <h2 style={{ ...disp, fontSize: mob ? 'clamp(26px, 7vw, 32px)' : 'clamp(32px, 3.6vw, 48px)', fontWeight: 800, color: P.ink, margin: 0, letterSpacing: '-0.03em', lineHeight: 1.12 }}>
              From a sentence to an investor-ready model.
            </h2>
          </Reveal>
          <Reveal delay={100} style={{ display: 'grid', gridTemplateColumns: mob ? '1fr' : 'repeat(3, 1fr)', gap: mob ? 36 : 56, maxWidth: 1080, margin: '0 auto' }}>
            {[
              { n: '1', title: 'Describe your business', icon: Sparkles, body: 'Type one sentence: "B2B SaaS, $30K MRR, targeting $5M ARR, 18-month runway." Koala reads your sector, stage, and scale automatically.' },
              { n: '2', title: 'Model builds itself',    icon: Zap,      body: 'A fully-linked Income Statement, Cash Flow, and Balance Sheet, seeded with sector-calibrated assumptions and three live scenarios, in under 60 seconds.' },
              { n: '3', title: 'Refine, share, raise',   icon: Share2,   body: 'Adjust any assumption, run what-if scenarios with the AI advisor, then share a live interactive report directly with your investors or board.' },
            ].map(({ n, title, icon: Icon, body: text }) => (
              <div key={n} style={{ textAlign: mob ? 'center' : 'left' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                  <span style={{ width: 44, height: 44, borderRadius: 12, background: P.ink, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ...disp, fontSize: 18, fontWeight: 700 }}>{n}</span>
                  <Icon size={20} color={P.accentDeep} />
                </div>
                <h3 style={{ ...disp, fontSize: mob ? 18 : 20, fontWeight: 700, color: P.ink, marginBottom: 10, letterSpacing: '-0.015em' }}>{title}</h3>
                <p style={{ ...body, fontSize: 15, lineHeight: 1.65, color: P.muted, margin: 0 }}>{text}</p>
              </div>
            ))}
          </Reveal>
          <SectionCTA label="Start with step one" location="how_cta" mob={mob} />
        </div>
      </section>

      {/* LEARN — free education library as a top-of-funnel on-ramp. Catches the
          visitor who is curious but intimidated ("I don't even know what a
          balance sheet is") and turns that into either a read or a signup. The
          three question-cards mirror the product's own three-statement motif. */}
      <section id="learn" style={{ padding: `${vp} 0 0` }}>
        <div style={{ ...maxW, padding: `0 ${sp}` }}>
          <Reveal style={{ maxWidth: 720, margin: `0 auto ${mob ? '36px' : '56px'}`, textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, ...body, fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: P.accentDeep, marginBottom: 16 }}>
              <GraduationCap size={16} /> Free learning library
            </div>
            <h2 style={{ ...disp, fontSize: mob ? 'clamp(26px, 7vw, 32px)' : 'clamp(32px, 3.6vw, 48px)', fontWeight: 800, color: P.ink, margin: '0 0 16px', letterSpacing: '-0.03em', lineHeight: 1.12 }}>
              Never read a balance sheet? Start here.
            </h2>
            <p style={{ ...body, fontSize: mob ? 15 : 17, color: P.muted, lineHeight: 1.65, maxWidth: 560, margin: '0 auto' }}>
              A plain-English library that turns the three financial statements from intimidating to obvious. No jargon, no accounting degree, no cost.
            </p>
          </Reveal>

          <Reveal delay={100} style={{ display: 'grid', gridTemplateColumns: mob ? '1fr' : 'repeat(3, 1fr)', gap: mob ? 16 : 24, maxWidth: 1000, margin: '0 auto' }}>
            {[
              { icon: TrendingUp, q: 'Are you making money?',      name: 'Income Statement',      slug: 'income-statement' },
              { icon: Scale,      q: 'What do you own vs. owe?',    name: 'Balance Sheet',         slug: 'balance-sheet' },
              { icon: Droplets,   q: 'Will you run out of cash?',   name: 'Cash Flow Statement',   slug: 'cash-flow-statement' },
            ].map(({ icon: Icon, q, name, slug }) => (
              <Link
                key={slug}
                to={`/learn/${slug}`}
                onClick={() => capture('learn_card_click', { slug })}
                style={{ display: 'flex', flexDirection: 'column', background: '#fff', border: `1px solid ${P.border}`, borderRadius: 18, padding: mob ? '22px 22px' : '26px 24px', textDecoration: 'none' }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 11, background: P.accentSoft, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Icon size={19} color={P.accentDeep} />
                </div>
                <div style={{ ...body, fontSize: 13, fontWeight: 700, color: P.accentDeep, marginBottom: 6 }}>{q}</div>
                <h3 style={{ ...disp, fontSize: mob ? 18 : 19, fontWeight: 700, color: P.ink, margin: '0 0 auto', letterSpacing: '-0.015em' }}>{name}</h3>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 16, ...body, fontSize: 14, fontWeight: 600, color: P.ink }}>
                  Read the guide <ArrowRight size={15} />
                </span>
              </Link>
            ))}
          </Reveal>

          <Reveal delay={160} style={{ textAlign: 'center', marginTop: mob ? 32 : 44 }}>
            <Link
              to="/learn"
              onClick={() => capture('cta_click', { location: 'learn_section' })}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, ...body, fontSize: 15, fontWeight: 600, color: P.accentDeep, textDecoration: 'none' }}
            >
              Browse all 10 plain-English guides <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* SECURITY — replaces the old plan-comparison table. Asking a founder
          to weigh $0 against $9 before they trust you with their P&L is the
          wrong question at this point in the page; "is my data safe" is the
          right one. Price now lives in the FAQ below. */}
      <section id="security" style={{ background: P.bgSoft, padding: `${vp} 0`, marginTop: mob ? 72 : 140 }}>
        <div style={{ ...maxW, padding: `0 ${sp}` }}>
          <Reveal style={{ maxWidth: 720, margin: `0 auto ${mob ? '36px' : '56px'}`, textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, ...body, fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: P.accentDeep, marginBottom: 16 }}>
              <ShieldCheck size={16} /> Security &amp; privacy
            </div>
            <h2 style={{ ...disp, fontSize: mob ? 'clamp(26px, 7vw, 32px)' : 'clamp(32px, 3.6vw, 48px)', fontWeight: 800, color: P.ink, margin: '0 0 16px', letterSpacing: '-0.03em', lineHeight: 1.12 }}>
              Your financials stay yours.
            </h2>
            <p style={{ ...body, fontSize: mob ? 15 : 17, color: P.muted, lineHeight: 1.65, maxWidth: 560, margin: '0 auto' }}>
              You’re handing over the most sensitive numbers your company has. Here is exactly what happens to them.
            </p>
          </Reveal>

          <Reveal delay={100} style={{ display: 'grid', gridTemplateColumns: mob ? '1fr' : 'repeat(2, 1fr)', gap: mob ? 16 : 24, maxWidth: 920, margin: '0 auto' }}>
            {SECURITY_POINTS.map(({ icon: Icon, title, body: text }) => (
              <div key={title} style={{ display: 'flex', gap: 16, background: P.bg, border: `1px solid ${P.border}`, borderRadius: 18, padding: mob ? '22px' : '26px 28px' }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: P.accentSoft, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={19} color={P.accentDeep} />
                </div>
                <div>
                  <h3 style={{ ...disp, fontSize: 17, fontWeight: 700, color: P.ink, margin: '0 0 7px', letterSpacing: '-0.015em' }}>{title}</h3>
                  <p style={{ ...body, fontSize: 14.5, lineHeight: 1.6, color: P.muted, margin: 0 }}>{text}</p>
                </div>
              </div>
            ))}
          </Reveal>

          <SectionCTA label="Build your model free" location="security_cta" mob={mob} />

          <Reveal delay={200} style={{ textAlign: 'center', marginTop: 18 }}>
            <Link
              to="/privacy"
              onClick={() => capture('cta_click', { location: 'security_privacy' })}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, ...body, fontSize: 14.5, fontWeight: 600, color: P.accentDeep, textDecoration: 'none' }}
            >
              Read the full privacy policy <ArrowRight size={15} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* FAQ — objection handling right before the final push, for a category
          where "an AI touched my financials" is the first thing to reassure. */}
      <section id="faq" style={{ padding: `0 ${sp} ${vp}` }}>
        <Reveal style={{ ...maxW }}>
          <div style={{ textAlign: 'center', marginBottom: mob ? 32 : 48 }}>
            <h2 style={{ ...disp, fontSize: mob ? 'clamp(26px, 7vw, 32px)' : 'clamp(30px, 3.2vw, 44px)', fontWeight: 800, color: P.ink, margin: 0, letterSpacing: '-0.03em' }}>
              Questions, answered.
            </h2>
          </div>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            {FAQ_ITEMS.map(item => <FaqItem key={item.q} {...item} />)}
          </div>
        </Reveal>
      </section>

      {/* CLOSING — the page's one dark statement: final CTA, contact, footer
          on a single surface with large rounded shoulders. */}
      <section style={{ background: P.dark, borderRadius: mob ? '28px 28px 0 0' : '48px 48px 0 0' }}>
        <div style={{ ...maxW, padding: `${mob ? '72px' : '132px'} ${sp} 0`, textAlign: 'center' }}>
          <h2 style={{ ...disp, fontSize: mob ? 'clamp(28px, 8vw, 36px)' : 'clamp(36px, 4.2vw, 56px)', fontWeight: 800, color: '#F8FAFC', margin: '0 0 18px', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            Your investors expect<br />institutional quality.
          </h2>
          <p style={{ ...body, fontSize: mob ? 15 : 18, color: 'rgba(248,250,252,0.55)', maxWidth: 480, margin: '0 auto 36px', lineHeight: 1.65 }}>
            Build your first 3-statement model in under 60 seconds. No spreadsheet, no finance degree, no credit card.
          </p>
          <PillLink to="/auth?mode=signup" tone="primary" size={mob ? 'md' : 'lg'} onClick={() => capture('cta_click', { location: 'final_cta' })}>
            Build your model free <ArrowRight size={17} />
          </PillLink>
          <div style={{ marginTop: 22, ...body, fontSize: 13.5, color: 'rgba(248,250,252,0.4)' }}>
            No credit card · Free forever · Encrypted &amp; private
          </div>
        </div>

        {/* CONTACT / FEEDBACK */}
        <div id="contact" style={{ ...maxW, padding: `${mob ? '80px' : '140px'} ${sp} ${mob ? '56px' : '88px'}`, display: 'grid', gridTemplateColumns: tab ? '1fr' : '1fr 1fr', gap: tab ? 36 : 72, alignItems: 'start' }}>
          <div>
            <div style={{ ...body, fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: P.accent, marginBottom: 16 }}>Get in touch</div>
            <h2 style={{ ...disp, fontSize: mob ? 'clamp(24px, 7vw, 30px)' : 'clamp(28px, 3vw, 40px)', fontWeight: 800, color: '#F8FAFC', margin: '0 0 14px', letterSpacing: '-0.025em' }}>
              Questions or feedback?
            </h2>
            <p style={{ ...body, fontSize: mob ? 15 : 16.5, color: 'rgba(248,250,252,0.55)', lineHeight: 1.65, maxWidth: 420 }}>
              Tell us what you’re building, report a bug, or suggest a feature. We read every message and usually reply within a day.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
              <a href="mailto:hello@koalastatements.com" style={{ display: 'inline-flex', alignItems: 'center', gap: 9, ...body, fontSize: 14.5, color: 'rgba(248,250,252,0.75)', textDecoration: 'none' }}>
                <Mail size={16} color={P.accent} /> hello@koalastatements.com
              </a>
              <Link to="/learn" style={{ display: 'inline-flex', alignItems: 'center', gap: 9, ...body, fontSize: 14.5, color: 'rgba(248,250,252,0.75)', textDecoration: 'none' }}>
                <BookOpen size={16} color={P.accent} /> Browse the free guides
              </Link>
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: mob ? '24px 20px' : '32px 30px' }}>
            {/* minHeight reserves the form's footprint so lazy-hydration causes no layout shift */}
            <React.Suspense fallback={<div style={{ minHeight: 360 }} aria-hidden="true" />}>
              <ContactForm theme="dark" source="landing" />
            </React.Suspense>
          </div>
        </div>

        {/* FOOTER */}
        <footer>
          <div style={{ ...maxW, padding: `0 ${sp} 32px`, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <PillLink to="/auth?mode=signup" tone="inverse" onClick={() => capture('cta_click', { location: 'footer_cta' })}>
              Get started free <ArrowRight size={16} />
            </PillLink>
            <Link
              to="/auth"
              onClick={() => capture('cta_click', { location: 'footer_login' })}
              style={{ ...body, fontSize: 15, fontWeight: 600, color: 'rgba(248,250,252,0.75)', textDecoration: 'none' }}
            >
              Log in
            </Link>
          </div>
          <div style={{ ...maxW, padding: `28px ${sp} 36px`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src="/koala-mascot-160.png" alt="" width={44} height={44} loading="lazy" decoding="async" style={{ display: 'block', objectFit: 'contain' }} />
              <span style={{ ...disp, fontSize: 16, fontWeight: 700, color: '#F8FAFC', letterSpacing: '-0.015em' }}>Koala Statements</span>
            </div>
            <div style={{ ...body, fontSize: 13, color: 'rgba(248,250,252,0.4)' }}>
              © {new Date().getFullYear()} Koala Statements · Not financial advice.
            </div>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <Link to="/templates" style={{ ...body, fontSize: 13, color: 'rgba(248,250,252,0.55)', textDecoration: 'none' }}>Templates</Link>
              <Link to="/tools"   style={{ ...body, fontSize: 13, color: 'rgba(248,250,252,0.55)', textDecoration: 'none' }}>Calculators</Link>
              <Link to="/learn"   style={{ ...body, fontSize: 13, color: 'rgba(248,250,252,0.55)', textDecoration: 'none' }}>Learn</Link>
              <Link to="/privacy" style={{ ...body, fontSize: 13, color: 'rgba(248,250,252,0.55)', textDecoration: 'none' }}>Privacy</Link>
              <Link to="/terms"   style={{ ...body, fontSize: 13, color: 'rgba(248,250,252,0.55)', textDecoration: 'none' }}>Terms</Link>
            </div>
          </div>
        </footer>
      </section>
      </main>

      <style>{`
        html, body, #root { overflow-x: hidden; max-width: 100vw; }
        * { box-sizing: border-box; }
        @media (max-width: 640px) {
          header a, header button { min-height: 44px; display: inline-flex; align-items: center; }
        }
        /* Text stays selectable. Blocking selection on marketing copy stops
           people copying the price, the feature list or the contact details
           into a Slack thread or an email — which is exactly the sharing you
           want — and breaks assistive tech that relies on selection. Only the
           decorative product mock opts out, since a stray drag there looks
           like a broken table rather than a screenshot. */
        .koala-mock {
          -webkit-user-select: none;
          user-select: none;
        }
        /* Horizontal scrollers inside the mock: no visible scrollbar chrome,
           momentum scrolling on iOS. */
        .koala-hscroll {
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }
        .koala-hscroll::-webkit-scrollbar { display: none; }
        .koala-faq summary::-webkit-details-marker { display: none; }
        .koala-faq summary::marker { content: ''; }
        .koala-faq[open] .koala-faq-chev { transform: rotate(180deg); }
      `}</style>
    </div>
  );
}
