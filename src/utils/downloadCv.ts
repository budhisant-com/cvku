import {
  EXPERIENCE_DATA,
  ExperienceItem,
  PROFILE_DATA,
  ProfileData,
  SKILLS_DATA,
  SkillItem,
  WORKS_DATA,
  WorkItem,
} from '../data/portfolioData';

/**
 * Escapes characters reserved in PDF literal strings and removes non-WinAnsi chars.
 */
function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface CvPayload {
  profile?: ProfileData;
  skills?: SkillItem[];
  experiences?: ExperienceItem[];
  works?: WorkItem[];
}

/**
 * Generates a clean, standards-compliant single-page A4 PDF CV for Budi Santosa, ST
 * directly in the browser using the latest live portfolio data.
 */
export function downloadCvPdf(custom?: CvPayload): void {
  const profile = custom?.profile ?? PROFILE_DATA;
  const skills = (custom?.skills ?? SKILLS_DATA).slice(0, 10);
  const experiences = (custom?.experiences ?? EXPERIENCE_DATA).slice(0, 5);
  const works = (custom?.works ?? WORKS_DATA).slice(0, 8);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 48;
  const contentWidth = pageWidth - marginX * 2;
  const ops: string[] = [];

  let y = pageHeight - 54;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.094, 0.094, 0.106]
  ) => {
    ops.push(
      `BT /${font} ${size.toFixed(1)} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm (${sanitizePdfText(text)}) Tj ET`
    );
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, width = 0.6, gray = 0.85) => {
    ops.push(`${gray.toFixed(3)} G ${width.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };

  const drawRect = (x: number, yPos: number, w: number, h: number, rgb: [number, number, number]) => {
    ops.push(`${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg ${x.toFixed(2)} ${yPos.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };

  // Top subtle accent bar
  drawRect(0, pageHeight - 8, pageWidth, 8, [0.114, 0.306, 0.847]);

  // Header
  drawText(profile.fullTitle, marginX, y, 20, 'F2', [0.094, 0.094, 0.106]);
  y -= 18;
  drawText(profile.role, marginX, y, 10.5, 'F2', [0.114, 0.306, 0.847]);
  y -= 15;
  drawText(
    `${profile.school}  |  ${profile.location}  |  ${profile.email}`,
    marginX,
    y,
    8.5,
    'F1',
    [0.322, 0.322, 0.357]
  );

  y -= 14;
  drawLine(marginX, y, marginX + contentWidth, y, 0.8, 0.82);

  // Profil Ringkas
  y -= 20;
  drawText('PROFIL SINGKAT', marginX, y, 8.5, 'F2', [0.114, 0.306, 0.847]);
  y -= 13;
  for (const line of wrapText(profile.bio, 96).slice(0, 5)) {
    drawText(line, marginX, y, 9, 'F1', [0.22, 0.22, 0.25]);
    y -= 12.5;
  }

  // Pendidikan
  y -= 8;
  drawText('PENDIDIKAN', marginX, y, 8.5, 'F2', [0.114, 0.306, 0.847]);
  y -= 13;
  for (const edu of profile.education.slice(0, 4)) {
    drawText(`- ${edu}`, marginX, y, 9, 'F1', [0.22, 0.22, 0.25]);
    y -= 12.5;
  }

  // Pengalaman Mengajar
  y -= 8;
  drawText('PENGALAMAN MENGAJAR', marginX, y, 8.5, 'F2', [0.114, 0.306, 0.847]);
  y -= 14;
  for (const exp of experiences) {
    if (y < 230) break;
    drawText(exp.role, marginX, y, 9.5, 'F2', [0.094, 0.094, 0.106]);
    drawText(exp.period, marginX + contentWidth - 95, y, 8.5, 'F1', [0.35, 0.35, 0.4]);
    y -= 11.5;
    drawText(`${exp.institution} - ${exp.location}`, marginX, y, 8.3, 'F1', [0.322, 0.322, 0.357]);
    y -= 11.5;
    for (const line of wrapText(exp.summary, 98).slice(0, 2)) {
      drawText(line, marginX, y, 8.5, 'F1', [0.25, 0.25, 0.28]);
      y -= 11;
    }
    y -= 6;
  }

  // Keahlian Utama
  y -= 4;
  drawLine(marginX, y, marginX + contentWidth, y, 0.6, 0.88);
  y -= 18;
  drawText('KEAHLIAN UTAMA', marginX, y, 8.5, 'F2', [0.114, 0.306, 0.847]);
  y -= 14;

  const half = Math.ceil(skills.length / 2);
  const colW = contentWidth / 2 - 12;
  const startSkillY = y;

  skills.forEach((skill, idx) => {
    const col = idx < half ? 0 : 1;
    const row = idx < half ? idx : idx - half;
    const x = marginX + col * (colW + 24);
    const sy = startSkillY - row * 24;

    drawText(skill.name.slice(0, 42), x, sy, 8.0, 'F2', [0.15, 0.15, 0.18]);
    drawText(`${skill.level}%`, x + colW - 22, sy, 7.8, 'F1', [0.35, 0.35, 0.4]);
    drawRect(x, sy - 6.5, colW, 3.2, [0.91, 0.91, 0.93]);
    drawRect(x, sy - 6.5, (colW * skill.level) / 100, 3.2, [0.114, 0.306, 0.847]);
  });

  y = startSkillY - half * 24 - 10;

  // Karya & Sertifikat Pilihan
  if (y > 90) {
    drawLine(marginX, y, marginX + contentWidth, y, 0.6, 0.88);
    y -= 18;
    drawText('KARYA & SERTIFIKAT PILIHAN', marginX, y, 8.5, 'F2', [0.114, 0.306, 0.847]);
    y -= 13;
    for (const work of works) {
      if (y < 60) break;
      const line = `${work.year}  |  ${work.title} - ${work.issuerOrContext}`;
      for (const wrapped of wrapText(line, 102).slice(0, 2)) {
        drawText(wrapped, marginX, y, 8.4, 'F1', [0.22, 0.22, 0.25]);
        y -= 11.2;
      }
      y -= 2;
    }
  }

  // Footer
  drawLine(marginX, 46, marginX + contentWidth, 46, 0.5, 0.88);
  drawText(
    `Dokumen Curriculum Vitae - ${profile.fullTitle} (Guru Informatika & KKA)`,
    marginX,
    33,
    7.8,
    'F1',
    [0.45, 0.45, 0.48]
  );
  drawText('2026', marginX + contentWidth - 20, 33, 7.8, 'F1', [0.45, 0.45, 0.48]);

  const streamContent = ops.join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj`,
    `4 0 obj << /Length ${streamContent.length} >> stream\n${streamContent}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    '6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += `${obj}\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'CV_Budi_Santosa_ST_Informatika_KKA.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
