export type TemplateBlockType =
  | 'nav-simple' | 'nav-centered'
  | 'footer-simple' | 'footer-columns'
  | 'hero-centered' | 'hero-split'
  | 'features-3col' | 'features-4col'
  | 'text-image' | 'stats-bar'
  | 'testimonials' | 'logo-grid'
  | 'cta-banner' | 'faq';

export type LayoutVariant = '1' | '2' | '3' | '1-2' | '2-1' | '4';
export type BlockType = TemplateBlockType | 'layout';

export interface BlockStyle {
  background?: string;
  padding?: string;
  bgColor?: string;
  bgImage?: string;
  bgTransparent?: boolean;
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  marginTop?: number;
  marginBottom?: number;
  borderStyle?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  shadow?: string;
}

export interface Block {
  id: string;
  type: BlockType;
  order: number;
  hidden?: boolean;
  fields: Record<string, unknown>;
  style: BlockStyle;
  layout?: LayoutVariant;
  columns?: unknown[];
}

export interface Theme {
  accent?: string;
  pageBg?: string;
  bodyFont?: string;
  headingFont?: string;
  baseFontSize?: number;
  radius?: number;
  buttonStyle?: 'filled' | 'outline' | 'ghost';
}

export interface Widget {
  id: string;
  type: string;
  props: Record<string, unknown>;
}

export type ButtonField = { label: string; url: string; variant: 'primary' | 'secondary' | 'outline' | 'ghost' };
export type LinkField = { label: string; url: string };
