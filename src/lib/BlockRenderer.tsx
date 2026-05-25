import type { Block, LayoutVariant, ButtonField, LinkField, Widget } from './types';
import { WidgetRenderer } from './WidgetRenderer';

const LAYOUT_COLS: Record<LayoutVariant, number[]> = {
  '1': [1], '2': [1, 1], '3': [1, 1, 1], '1-2': [1, 2], '2-1': [2, 1], '4': [1, 1, 1, 1],
};

function btnClass(v: ButtonField['variant'] = 'primary') {
  switch (v) {
    case 'primary':   return { className: 'px-5 py-2.5 rounded-md text-white font-medium text-sm', style: { background: '#3b82f6' } };
    case 'secondary': return { className: 'px-5 py-2.5 rounded-md text-white font-medium text-sm', style: { background: '#0f172a' } };
    case 'outline':   return { className: 'px-5 py-2.5 rounded-md font-medium text-sm border border-slate-300 text-slate-700', style: {} };
    case 'ghost':     return { className: 'px-5 py-2.5 rounded-md font-medium text-sm text-slate-700', style: {} };
  }
}

function Btn({ b }: { b?: ButtonField }) {
  if (!b?.label) return null;
  const { className, style } = btnClass(b.variant);
  return <a href={b.url || '#'} data-pb-btn={b.variant ?? 'primary'} className={className} style={style}>{b.label}</a>;
}

function Logo({ image, text, dark }: { image?: string; text?: string; dark?: boolean }) {
  if (image) return <img src={image} alt={text || 'Logo'} className="h-7 w-auto object-contain" />;
  return <div className={`font-bold text-xl ${dark ? 'text-white' : 'text-slate-900'}`}>{text}</div>;
}

function blockWrapStyle(block: Block): React.CSSProperties {
  const s = block.style || {};
  const bg = s.bgColor && !s.bgTransparent ? s.bgColor : (s.background && s.background !== 'transparent' ? s.background : undefined);
  return {
    ...(bg ? { background: bg } : {}),
    ...(s.bgImage && !s.bgTransparent ? { backgroundImage: `url(${s.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}),
    ...(s.paddingTop    != null ? { paddingTop:    s.paddingTop    } : {}),
    ...(s.paddingBottom != null ? { paddingBottom: s.paddingBottom } : {}),
    ...(s.paddingLeft   != null ? { paddingLeft:   s.paddingLeft   } : {}),
    ...(s.paddingRight  != null ? { paddingRight:  s.paddingRight  } : {}),
    ...(s.marginTop     != null ? { marginTop:     s.marginTop     } : {}),
    ...(s.marginBottom  != null ? { marginBottom:  s.marginBottom  } : {}),
    ...(s.borderStyle && s.borderStyle !== 'none' ? {
      borderStyle: s.borderStyle,
      borderColor: s.borderColor || '#e2e8f0',
      borderWidth: `${s.borderWidth || 1}px`,
    } : {}),
    ...(s.borderRadius != null ? { borderRadius: `${s.borderRadius}px` } : {}),
  };
}

export function BlockRenderer({ block }: { block: Block }) {
  if (block.hidden) return null;

  const f = block.fields as Record<string, unknown>;
  const wrapStyle = blockWrapStyle(block);

  switch (block.type) {
    case 'nav-simple':
      return (
        <nav className="flex items-center justify-between px-10 py-4" style={{ background: '#0f172a', ...wrapStyle }}>
          <Logo image={f.logoImage as string} text={f.logoText as string} dark />
          <div className="flex gap-8 text-white text-sm">
            {((f.links as LinkField[]) ?? []).map((l, i) => (
              <a key={i} href={l.url || '#'} className="hover:opacity-75 transition-opacity">{l.label}</a>
            ))}
          </div>
          <Btn b={f.cta as ButtonField} />
        </nav>
      );

    case 'nav-centered':
      return (
        <nav className="flex flex-col items-center gap-3 px-10 py-5" style={{ background: '#0f172a', ...wrapStyle }}>
          <Logo image={f.logoImage as string} text={f.logoText as string} dark />
          <div className="flex gap-8 text-white text-sm">
            {((f.links as LinkField[]) ?? []).map((l, i) => (
              <a key={i} href={l.url || '#'} className="hover:opacity-75 transition-opacity">{l.label}</a>
            ))}
          </div>
        </nav>
      );

    case 'hero-centered': {
      const bg = f.bgImage as string;
      return (
        <section
          className="py-24 px-6 text-center relative"
          style={bg ? { backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center', ...wrapStyle } : { background: '#ffffff', ...wrapStyle }}
        >
          <h1 className="text-5xl font-bold tracking-tight text-slate-900 mb-5">{f.headline as string}</h1>
          <p className="text-lg text-slate-500 mb-8 max-w-2xl mx-auto">{f.subtext as string}</p>
          <div className="flex gap-3 justify-center">
            <Btn b={f.primaryCta as ButtonField} />
            <Btn b={f.secondaryCta as ButtonField} />
          </div>
        </section>
      );
    }

    case 'hero-split': {
      const right = f.imageRight !== false;
      const img = (
        <div className="aspect-video rounded-lg bg-slate-200 overflow-hidden">
          {(f.image as string) && <img src={f.image as string} alt="" className="w-full h-full object-cover" />}
        </div>
      );
      const text = (
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-4">{f.headline as string}</h1>
          <p className="text-slate-500 mb-6">{f.subtext as string}</p>
          <Btn b={f.cta as ButtonField} />
        </div>
      );
      return (
        <section className="bg-white py-20 px-10 grid grid-cols-2 gap-10 items-center" style={wrapStyle}>
          {right ? <>{text}{img}</> : <>{img}{text}</>}
        </section>
      );
    }

    case 'features-3col':
    case 'features-4col': {
      const cols = block.type === 'features-3col' ? 3 : 4;
      const features = (f.features as { icon: string; title: string; description: string }[]) ?? [];
      return (
        <section className="py-20 px-10" style={{ background: '#f1f5f9', ...wrapStyle }}>
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-3">{f.title as string}</h2>
          {(f.subtext as string) && <p className="text-center text-slate-500 mb-10 max-w-2xl mx-auto">{f.subtext as string}</p>}
          <div className="grid gap-6 max-w-6xl mx-auto" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {features.map((ft, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-3xl mb-3">{ft.icon}</div>
                <h3 className="font-bold text-slate-900 mb-2">{ft.title}</h3>
                <p className="text-sm text-slate-500">{ft.description}</p>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'text-image': {
      const right = f.imageRight !== false;
      const img = (
        <div className="aspect-video rounded-lg bg-slate-200 overflow-hidden">
          {(f.image as string) && <img src={f.image as string} alt="" className="w-full h-full object-cover" />}
        </div>
      );
      const text = (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">{f.headline as string}</h2>
          <p className="text-slate-500">{f.subtext as string}</p>
        </div>
      );
      return (
        <section className="bg-white py-20 px-10" style={wrapStyle}>
          <div className="grid grid-cols-2 gap-10 items-center max-w-6xl mx-auto">
            {right ? <>{text}{img}</> : <>{img}{text}</>}
          </div>
        </section>
      );
    }

    case 'stats-bar': {
      const stats = (f.stats as { number: string; label: string; prefix: string; suffix: string }[]) ?? [];
      return (
        <section className="py-14 px-10 bg-white" style={wrapStyle}>
          <div className="grid gap-6 max-w-5xl mx-auto text-center" style={{ gridTemplateColumns: `repeat(${Math.max(stats.length, 1)}, minmax(0, 1fr))` }}>
            {stats.map((s, i) => (
              <div key={i}>
                <div className="text-3xl font-bold text-slate-900">{s.prefix}{s.number}{s.suffix}</div>
                <div className="text-sm text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'testimonials': {
      const items = (f.items as { quote: string; author: string; role: string; avatar: string }[]) ?? [];
      return (
        <section className="py-20 px-10" style={{ background: '#f1f5f9', ...wrapStyle }}>
          <div className="grid grid-cols-3 gap-6 max-w-6xl mx-auto">
            {items.map((t, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow-sm">
                <p className="text-slate-700 italic mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden shrink-0">
                    {t.avatar && <img src={t.avatar} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{t.author}</div>
                    <div className="text-xs text-slate-500">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'logo-grid': {
      const logos = (f.logos as { src: string; alt: string }[]) ?? [];
      return (
        <section className="py-16 px-10 bg-white" style={wrapStyle}>
          {(f.title as string) && <p className="text-center text-sm text-slate-500 mb-8">{f.title as string}</p>}
          <div className="flex flex-wrap justify-center gap-6 max-w-5xl mx-auto">
            {logos.map((l, i) => (
              <div key={i} className="h-10 rounded bg-slate-100 overflow-hidden flex items-center justify-center px-4">
                {l.src
                  ? <img src={l.src} alt={l.alt} className="max-h-full max-w-full object-contain" />
                  : <span className="text-xs text-slate-400">{l.alt}</span>
                }
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'cta-banner':
      return (
        <section className="py-20 px-6 text-center" style={{ background: '#1e3a8a', ...wrapStyle }}>
          <h2 className="text-4xl font-bold text-white mb-3">{f.headline as string}</h2>
          <p className="text-blue-100 mb-6">{f.subtext as string}</p>
          <Btn b={f.button as ButtonField} />
        </section>
      );

    case 'faq': {
      const items = (f.items as { question: string; answer: string }[]) ?? [];
      return (
        <section className="py-20 px-10 bg-white" style={wrapStyle}>
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-10">{f.title as string}</h2>
          <div className="max-w-2xl mx-auto space-y-3">
            {items.map((q, i) => (
              <details key={i} className="border border-slate-200 rounded-lg p-4 group">
                <summary className="font-medium text-slate-900 cursor-pointer list-none flex justify-between items-center">
                  {q.question}
                  <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                </summary>
                <div className="text-sm text-slate-500 mt-3">{q.answer}</div>
              </details>
            ))}
          </div>
        </section>
      );
    }

    case 'footer-simple':
      return (
        <footer className="flex items-center justify-between px-10 py-6" style={{ background: '#0f172a', ...wrapStyle }}>
          <div className="text-white text-sm flex items-center gap-3">
            <Logo image={f.logoImage as string} text={f.logoText as string} dark />
            <span className="text-slate-400">{f.copyright as string}</span>
          </div>
          <div className="flex gap-6 text-sm text-slate-300">
            {((f.links as LinkField[]) ?? []).map((l, i) => (
              <a key={i} href={l.url || '#'} className="hover:text-white transition-colors">{l.label}</a>
            ))}
          </div>
        </footer>
      );

    case 'footer-columns':
      return (
        <footer className="px-10 py-12" style={{ background: '#0f172a', ...wrapStyle }}>
          <div className="grid grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div>
              <Logo image={f.logoImage as string} text={f.logoText as string} dark />
              <p className="text-slate-400 text-sm mt-3">{f.tagline as string}</p>
              <p className="text-slate-500 text-xs mt-4">{f.copyright as string}</p>
            </div>
            {[1, 2, 3].map((n) => (
              <div key={n}>
                <div className="text-white font-semibold mb-3 text-sm">{f[`col${n}Title`] as string}</div>
                <ul className="space-y-2 text-sm text-slate-400">
                  {((f[`col${n}Links`] as LinkField[]) ?? []).map((l, i) => (
                    <li key={i}><a href={l.url || '#'} className="hover:text-white transition-colors">{l.label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </footer>
      );

    case 'layout': {
      const variant: LayoutVariant = block.layout ?? '2';
      const cols = LAYOUT_COLS[variant];
      const rawCols = (f.columns as Widget[][]) ?? [];
      const colsData: Widget[][] = cols.map((_, i) =>
        Array.isArray(rawCols[i]) ? rawCols[i] : []
      );
      return (
        <section className="py-10 px-10" style={{ background: '#ffffff', ...wrapStyle }}>
          <div className="grid gap-6 max-w-6xl mx-auto" style={{ gridTemplateColumns: cols.map((c) => `${c}fr`).join(' ') }}>
            {colsData.map((widgets, i) => (
              <div key={i} className="space-y-4">
                {widgets.map((w) => <WidgetRenderer key={w.id} widget={w} />)}
              </div>
            ))}
          </div>
        </section>
      );
    }

    default:
      return null;
  }
}
