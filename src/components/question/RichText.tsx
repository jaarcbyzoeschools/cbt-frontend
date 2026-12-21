// ================================================================
//  Text with maths: anything between $ … $ is drawn as a formula
//  (KaTeX, bundled — works offline). Chemistry: $\ce{H2SO4}$.
//  Line breaks in the Excel cell are kept. Write \$ for a dollar sign.
// ================================================================

import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/contrib/mhchem';
import 'katex/dist/katex.min.css';

type Part = { readonly math: boolean; readonly text: string };

export function splitMath(text: string): Part[] {
  const parts: Part[] = [];
  let buf = '';
  let math = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\' && text[i + 1] === '$') { buf += '$'; i++; continue; }
    if (ch === '$') {
      if (buf !== '') parts.push({ math, text: buf });
      buf = '';
      math = !math;
      continue;
    }
    buf += ch;
  }
  // An unclosed $ is shown as written.
  if (math) parts.push({ math: false, text: `$${buf}` });
  else if (buf !== '') parts.push({ math: false, text: buf });
  return parts;
}

function toHtml(tex: string): string {
  return katex.renderToString(tex, { throwOnError: false, output: 'html', strict: false });
}

interface Props {
  readonly text      : string | null | undefined;
  readonly className?: string;
}

export function RichText({ text, className = '' }: Props): React.JSX.Element | null {
  const parts = useMemo((): Part[] => splitMath(text ?? ''), [text]);
  if (parts.length === 0) return null;
  return (
    <span className={`whitespace-pre-wrap ${className}`}>
      {parts.map((p, i) => p.math
        ? <span key={i} dangerouslySetInnerHTML={{ __html: toHtml(p.text) }} />
        : <React.Fragment key={i}>{p.text}</React.Fragment>)}
    </span>
  );
}
