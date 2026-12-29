// Splits text into plain parts and $maths$ parts for RichText.

export type Part = { readonly math: boolean; readonly text: string };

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
