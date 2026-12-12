/* Copyright (c) 2026 Blaine Bouvier. CPAL-1.0. */
export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function linesFor(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/u)) {
    if (ctx.measureText(word).width > width) {
      if (line) { lines.push(line); line = ''; }
      for (const char of word) {
        if (ctx.measureText(line + char).width > width && line) { lines.push(line); line = ''; }
        line += char;
      }
      continue;
    }
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function fittedParagraph(ctx, text, { x, y, width, height, size, family, spacing = 1.22 }) {
  // Imported cards may be longer than the authored catalog. Fit every complete
  // paragraph into its own reserved rectangle, including unbroken long words.
  // Set the actual canvas font on every pass and again when drawing so the
  // measured font, line spacing, and rendered font can never diverge.
  let fitted;
  for (let fontSize = size; fontSize >= 1; fontSize -= 1) {
    const font = `${fontSize}px ${family}`;
    ctx.font = font;
    const lines = linesFor(ctx, text, width);
    const lineHeight = Math.ceil(fontSize * spacing);
    if (lines.length * lineHeight <= height) {
      fitted = { font, lines, lineHeight };
      break;
    }
  }
  if (!fitted) throw new Error('This spark is too long to fit in an image. You can copy the spark instead.');
  ctx.font = fitted.font;
  fitted.lines.forEach((line, index) => ctx.fillText(line, x, y + index * fitted.lineHeight));
}

export async function downloadSparkImage(spark) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image downloads are not supported in this browser. You can copy the spark instead.');
  ctx.fillStyle = '#102c2a';
  ctx.fillRect(0, 0, 1080, 1350);
  const glow = ctx.createRadialGradient(900, 200, 20, 900, 200, 600);
  glow.addColorStop(0, '#28483a');
  glow.addColorStop(1, '#102c2a');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 850);
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#e1fda2';
  ctx.font = '110px Georgia, serif';
  ctx.fillText('in', 80, 60);
  ctx.font = '32px Georgia, serif';
  ctx.fillStyle = '#f4b69b';
  ctx.fillText('✳', 178, 66);
  ctx.strokeStyle = '#91ab7f55';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(890, 148, 92, 36, -0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e1fda2';
  ctx.beginPath(); ctx.arc(890, 148, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4b69b';
  fittedParagraph(ctx, spark.title.toUpperCase(), {
    x: 80, y: 255, width: 900, height: 60, size: 22, family: 'sans-serif', spacing: 1.25,
  });
  ctx.fillStyle = '#f4f1e7';
  fittedParagraph(ctx, spark.line, {
    x: 80, y: 340, width: 910, height: 540, size: 76, family: 'Georgia, serif', spacing: 1.22,
  });
  const actionTop = 950;
  ctx.strokeStyle = '#ffffff30';
  ctx.beginPath(); ctx.moveTo(80, actionTop - 34); ctx.lineTo(1000, actionTop - 34); ctx.stroke();
  ctx.fillStyle = '#e1fda2';
  ctx.font = '21px sans-serif';
  ctx.fillText('ONE SMALL STEP', 80, actionTop);
  ctx.fillStyle = '#f4f1e7';
  fittedParagraph(ctx, spark.action.label, {
    x: 80, y: actionTop + 45, width: 910, height: 150, size: 36, family: 'Georgia, serif', spacing: 1.22,
  });
  ctx.fillStyle = '#b9c6bb';
  ctx.font = '21px sans-serif';
  ctx.fillText('in by Blaine Bouvier', 80, 1220);
  ctx.font = '18px sans-serif';
  ctx.fillText('© 2026 Blaine Bouvier · github.com/WebWalker3D/in', 80, 1255);
  let blob;
  try {
    blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  } catch {
    throw new Error('The image could not be created. You can copy the spark instead.');
  }
  if (!blob) throw new Error('The image could not be created. You can copy the spark instead.');
  downloadBlob(blob, `in-${spark.id.replace(/[^a-z0-9-]/gi, '-').slice(0, 70)}.png`);
}
