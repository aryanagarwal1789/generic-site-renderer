import { SitePreview } from '@/components/SitePreview';
import type { Block, Theme } from '@/lib/types';

const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:1337';

async function fetchPage(pageKey: string): Promise<{ blocks: Block[]; theme?: Theme } | null> {
  try {
    const res = await fetch(`${BACKEND}/site/builder/pages/${pageKey}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.page ?? null;
  } catch {
    return null;
  }
}

export default async function PageRoute({
  params,
  searchParams,
}: {
  params: Promise<{ pageKey: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { pageKey } = await params;
  const { preview } = await searchParams;
  const page = await fetchPage(pageKey);

  if (!page) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'system-ui', color: '#64748b' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: '#0f172a', marginBottom: 8 }}>Page not found</h1>
          <p style={{ fontSize: 14 }}>No page exists for <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{pageKey}</code></p>
        </div>
      </div>
    );
  }

  return (
    <SitePreview
      initialBlocks={page.blocks ?? []}
      initialTheme={page.theme}
      isEditMode={preview === '1'}
    />
  );
}
