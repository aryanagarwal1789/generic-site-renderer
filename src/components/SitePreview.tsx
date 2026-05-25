'use client';

import { useEffect, useState } from 'react';
import { BlockRenderer } from '@/lib/BlockRenderer';
import type { Block, Theme } from '@/lib/types';

interface SitePreviewProps {
  initialBlocks: Block[];
  initialTheme?: Theme;
  isEditMode?: boolean;
}

export function SitePreview({ initialBlocks, initialTheme, isEditMode = false }: SitePreviewProps) {
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [theme, setTheme] = useState<Theme | undefined>(initialTheme);

  useEffect(() => {
    if (window.parent === window) return;
    window.parent.postMessage({ type: 'PREVIEW_READY' }, '*');
  }, []);

  useEffect(() => {
    if (window.parent === window) return;
    function handleClick(e: MouseEvent) {
      const anchor = (e.target as HTMLElement).closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      if (!href || href === '#') { e.preventDefault(); return; }
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) return;
      e.preventDefault();
      const slug = href.replace(/^\//, '').split('?')[0] || '';
      if (slug) window.parent.postMessage({ type: 'BUILDER_NAVIGATE', slug }, '*');
    }
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  useEffect(() => {
    if (window.parent === window) return;

    function handleMessage(event: MessageEvent) {
      const data = event.data ?? {};

      if (data.type === 'BUILDER_BLOCK_UPDATE') {
        const { blockId, fields, style } = data as {
          blockId: string;
          fields?: Record<string, unknown>;
          style?: Record<string, unknown>;
        };
        setBlocks(prev =>
          prev.map(b =>
            b.id === blockId
              ? {
                  ...b,
                  ...(fields !== undefined ? { fields: { ...b.fields, ...fields } } : {}),
                  ...(style  !== undefined ? { style:  { ...b.style,  ...style  } as Block['style'] } : {}),
                }
              : b
          )
        );
      }

      if (data.type === 'BUILDER_BLOCKS_REORDER') {
        const { blocks: newBlocks } = data as { blocks: Block[] };
        if (Array.isArray(newBlocks)) setBlocks(newBlocks);
      }

      if (data.type === 'BUILDER_THEME_UPDATE') {
        const { theme: newTheme } = data as { theme: Theme };
        if (newTheme) setTheme(newTheme);
      }
    }

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const sorted = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div
      style={{
        fontFamily: theme?.bodyFont ? `'${theme.bodyFont}', system-ui, sans-serif` : undefined,
        fontSize: theme?.baseFontSize ? `${theme.baseFontSize}px` : undefined,
        background: theme?.pageBg || undefined,
        ['--pb-accent' as string]: theme?.accent || '#3b82f6',
        ['--pb-radius' as string]: theme?.radius != null ? `${theme.radius}px` : '6px',
      }}
    >
      {theme?.accent && (
        <style>{`
          [data-pb-btn="primary"] { background: ${theme.accent} !important; border-radius: var(--pb-radius) !important; }
          [data-pb-btn="outline"]  { border-color: ${theme.accent} !important; color: ${theme.accent} !important; border-radius: var(--pb-radius) !important; }
          [data-pb-btn="ghost"]    { color: ${theme.accent} !important; border-radius: var(--pb-radius) !important; }
        `}</style>
      )}
      {sorted.map(block => (
        <div key={block.id} {...(isEditMode ? { 'data-section-id': block.id } : {})}>
          <BlockRenderer block={block} />
        </div>
      ))}
    </div>
  );
}
