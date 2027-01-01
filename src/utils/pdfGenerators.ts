import { jsPDF } from 'jspdf';
import {
  ArchiveReport,
  MeetingMinute,
  Member,
  MemoRecord,
  NoteItem,
  TaskItem,
} from '../types';
import {
  formatMalayDate,
  getEventsForDate,
  MALAY_DAYS_SHORT,
  MRSM_DAY_META_2027,
} from '../data/calendar2027';

async function loadImageAsPngDataUrl(url: string): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 200;
    canvas.height = img.naturalHeight || 200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function addFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setDrawColor(210, 200, 220);
    doc.line(15, pageHeight - 14, pageWidth - 15, pageHeight - 14);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 115);
    doc.text(
      'Pelantar ini dibangunkan oleh Cikgu Wan Bee © 2027  |  SIRMA — MRSM Kuantan',
      15,
      pageHeight - 9
    );
    doc.text(`Muka surat ${i} / ${pageCount}`, pageWidth - 15, pageHeight - 9, {
      align: 'right',
    });
  }
}

export async function generateMemoPdf(memo: MemoRecord, logoUrl = './logo-mrsm.webp') {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 20;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  // Logo & Header
  const logoPng = await loadImageAsPngDataUrl(logoUrl);
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', marginX, y - 2, 22, 18);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(67, 18, 89); // MRSM purple
  doc.text('MAKTAB RENDAH SAINS MARA KUANTAN', pageWidth / 2 + 6, y + 3, {
    align: 'center',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 95);
  doc.text(
    'Jalan Tok Sira, Alor Akar, 25250 Kuantan, Pahang  |  Tel: 09-5674439',
    pageWidth / 2 + 6,
    y + 8.5,
    { align: 'center' }
  );
  doc.text('Jawatankuasa Penerbitan Majalah Sintesis (SIRMA)', pageWidth / 2 + 6, y + 13, {
    align: 'center',
  });

  y += 20;
  doc.setDrawColor(67, 18, 89);
  doc.setLineWidth(0.9);
  doc.line(marginX, y, pageWidth - marginX, y);
  doc.setDrawColor(242, 193, 46);
  doc.setLineWidth(0.5);
  doc.line(marginX, y + 1.4, pageWidth - marginX, y + 1.4);

  y += 10;
  doc.setFillColor(67, 18, 89);
  doc.roundedRect(marginX, y - 6, contentWidth, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text('MEMO BKP SIRMA', pageWidth / 2, y + 0.5, { align: 'center' });

  y += 12;

  // Meta grid
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 40);
  const drawMetaRow = (label: string, value: string) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, marginX, y);
    doc.text(':', marginX + 26, y);
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(value || '-', contentWidth - 32);
    doc.text(lines, marginX + 30, y);
    y += Math.max(6, lines.length * 5.2);
  };

  drawMetaRow('No. Rujukan', memo.memoNumber);
  drawMetaRow('Kepada', memo.recipients.join(', '));
  drawMetaRow('Tarikh', formatMalayDate(memo.date));
  drawMetaRow('Masa', memo.time ? `${memo.time}` : '-');

  y += 2;
  doc.setDrawColor(200, 200, 210);
  doc.setLineWidth(0.3);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 8;

  // Perkara
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(20, 20, 30);
  const subjectLines = doc.splitTextToSize(
    `PERKARA: ${(memo.subject || '').toUpperCase()}`,
    contentWidth
  );
  doc.text(subjectLines, marginX, y);
  y += subjectLines.length * 5.5 + 5;

  // Body paragraphs
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(35, 35, 45);

  const writeParagraph = (text: string) => {
    if (!text || !text.trim()) return;
    const lines = doc.splitTextToSize(text.trim(), contentWidth);
    if (y + lines.length * 5.2 > 265) {
      doc.addPage();
      y = 20;
    }
    doc.text(lines, marginX, y);
    y += lines.length * 5.2 + 4.5;
  };

  writeParagraph(memo.paragraph1);
  writeParagraph(memo.paragraph2);

  // Conditional Tarikh / Masa / Tempat — HIDE completely if not included or empty
  const hasEventDate = Boolean(memo.eventDate && memo.eventDate.trim());
  const hasEventTime = Boolean(memo.eventTime && memo.eventTime.trim());
  const hasEventVenue = Boolean(memo.eventVenue && memo.eventVenue.trim());

  if (memo.includeEventDetails && (hasEventDate || hasEventTime || hasEventVenue)) {
    const rows: [string, string][] = [];
    if (hasEventDate) rows.push(['Tarikh', formatMalayDate(memo.eventDate!)]);
    if (hasEventTime) rows.push(['Masa', memo.eventTime!]);
    if (hasEventVenue) rows.push(['Tempat', memo.eventVenue!]);

    const boxHeight = rows.length * 6.5 + 6;
    if (y + boxHeight > 265) {
      doc.addPage();
      y = 20;
    }
    doc.setFillColor(248, 244, 252);
    doc.setDrawColor(215, 200, 230);
    doc.roundedRect(marginX + 6, y - 2, contentWidth - 12, boxHeight, 2, 2, 'FD');

    let boxY = y + 4;
    rows.forEach(([lbl, val]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(lbl, marginX + 12, boxY);
      doc.text(':', marginX + 34, boxY);
      doc.setFont('helvetica', 'normal');
      doc.text(val, marginX + 38, boxY);
      boxY += 6.5;
    });
    y += boxHeight + 5;
  }

  writeParagraph(memo.paragraph3);
  writeParagraph(memo.paragraph4);

  if (y + 52 > 272) {
    doc.addPage();
    y = 22;
  }

  y += 3;
  doc.setFont('helvetica', 'normal');
  doc.text('Sekian, terima kasih.', marginX, y);
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.text('Yang menjalankan tugas,', marginX, y);
  y += 5;

  // Digital Signature
  if (memo.signatureDataUrl) {
    try {
      doc.addImage(memo.signatureDataUrl, 'PNG', marginX, y, 48, 18);
      y += 20;
    } catch {
      y += 16;
    }
  } else {
    y += 15;
    doc.setDrawColor(160, 160, 175);
    doc.line(marginX, y, marginX + 55, y);
    y += 5;
  }

  doc.setFont('helvetica', 'bold');
  doc.text(`(${(memo.signerName || 'SETIAUSAHA').toUpperCase()})`, marginX, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(memo.signerTitle || 'Setiausaha', marginX, y);
  y += 5;
  doc.text('Jawatankuasa Penerbitan Majalah Sintesis (SIRMA)', marginX, y);
  y += 5;
  doc.text('Maktab Rendah Sains MARA Kuantan', marginX, y);

  addFooter(doc);
  const safeSubject = (memo.subject || 'Memo').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
  doc.save(`MEMO_BKP_SIRMA_${safeSubject}.pdf`);
}

export async function generateTasksReportPdf(
  tasks: TaskItem[],
  members: Member[],
  reportTitle: string,
  generatedBy: string,
  logoUrl = './logo-mrsm.webp'
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  let y = 14;

  const logoPng = await loadImageAsPngDataUrl(logoUrl);
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', marginX, y - 2, 18, 15);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(67, 18, 89);
  doc.text('LAPORAN TUGASAN & PEMANTAUAN SIRMA', pageWidth / 2, y + 3, { align: 'center' });
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 85);
  doc.text(
    'Jawatankuasa Penerbitan Majalah Sintesis — Maktab Rendah Sains MARA Kuantan',
    pageWidth / 2,
    y + 9,
    { align: 'center' }
  );

  y += 17;
  doc.setDrawColor(67, 18, 89);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 6;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Tajuk Laporan: ${reportTitle}`, marginX, y);
  doc.text(`Dijana Oleh: ${generatedBy}`, pageWidth - marginX, y, { align: 'right' });
  y += 5;

  const selesai = tasks.filter((t) => t.status === 'Selesai').length;
  const sedang = tasks.filter((t) => t.status === 'Sedang Dilakukan').length;
  const bermasalah = tasks.filter((t) => t.status === 'Bermasalah').length;
  const totalWeight = tasks.reduce((acc, t) => acc + t.weight, 0);

  doc.setFillColor(246, 242, 250);
  doc.roundedRect(marginX, y, pageWidth - marginX * 2, 9, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(67, 18, 89);
  doc.text(
    `Jumlah Tugasan: ${tasks.length}   |   Selesai: ${selesai}   |   Sedang Dilakukan: ${sedang}   |   Bermasalah: ${bermasalah}   |   Jumlah Pemberat: ${totalWeight}`,
    marginX + 4,
    y + 6
  );
  y += 13;

  // Table headers
  const cols = [
    { label: 'Tarikh/Masa', x: marginX, w: 28 },
    { label: 'Nama Program', x: marginX + 28, w: 56 },
    { label: 'Ahli & Peranan', x: marginX + 84, w: 46 },
    { label: 'Status', x: marginX + 130, w: 28 },
    { label: 'Pemberat', x: marginX + 158, w: 18 },
    { label: 'Tindakan Akhir & Catatan Masalah', x: marginX + 176, w: 93 },
  ];

  const drawHeader = () => {
    doc.setFillColor(67, 18, 89);
    doc.rect(marginX, y, pageWidth - marginX * 2, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    cols.forEach((c) => {
      doc.text(c.label, c.x + 2, y + 5.3);
    });
    y += 9;
  };

  drawHeader();

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 30, 40);

  tasks.forEach((task, idx) => {
    const names = task.assigneeIds
      .map((id) => members.find((m) => m.id === id)?.name || id)
      .join(', ');
    const progLines = doc.splitTextToSize(task.programName, cols[1].w - 3);
    const assigneeLines = doc.splitTextToSize(
      `${names}\n(${task.assigneeRole})`,
      cols[2].w - 3
    );
    const actionText =
      (task.finalAction || '-') +
      (task.problemNote ? `\n[MASALAH]: ${task.problemNote}` : '') +
      (task.verifiedBySuperAdmin ? '\n[Disahkan Penasihat]' : '');
    const actionLines = doc.splitTextToSize(actionText, cols[5].w - 3);

    const maxLines = Math.max(progLines.length, assigneeLines.length, actionLines.length, 2);
    const rowH = maxLines * 4.2 + 3.5;

    if (y + rowH > 192) {
      doc.addPage();
      y = 16;
      drawHeader();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 30, 40);
    }

    if (idx % 2 === 1) {
      doc.setFillColor(250, 248, 253);
      doc.rect(marginX, y - 1, pageWidth - marginX * 2, rowH, 'F');
    }

    doc.text(`${formatMalayDate(task.date)}\n${task.time}`, cols[0].x + 2, y + 3);
    doc.text(progLines, cols[1].x + 2, y + 3);
    doc.text(assigneeLines, cols[2].x + 2, y + 3);
    doc.text(task.status, cols[3].x + 2, y + 3);
    doc.text(`${task.weight}`, cols[4].x + 6, y + 3);
    doc.text(actionLines, cols[5].x + 2, y + 3);

    doc.setDrawColor(230, 225, 235);
    doc.line(marginX, y + rowH - 1, pageWidth - marginX, y + rowH - 1);
    y += rowH;
  });

  addFooter(doc);
  doc.save(`Laporan_Tugasan_SIRMA_2027.pdf`);
}

export async function generateMeetingMinutePdf(
  minute: MeetingMinute,
  logoUrl = './logo-mrsm.webp'
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 20;
  const contentWidth = pageWidth - marginX * 2;
  let y = 15;

  const session = minute.session || '26/27';
  const bil = minute.bilNumber || '1';
  const year = minute.year || '2027';

  // Centered MRSM Logo (matching official template Page 1)
  const logoPng = await loadImageAsPngDataUrl(logoUrl);
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', pageWidth / 2 - 14, y, 28, 22);
    y += 26;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 30);
  doc.text(`MINIT MESYUARAT (BKP SIRMA) ${session}`, pageWidth / 2, y, {
    align: 'center',
  });
  y += 6;
  doc.text(`BIL. ${bil}/${year}`, pageWidth / 2, y, { align: 'center' });
  y += 12;

  // Tarikh / Masa / Tempat
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(25, 25, 35);
  doc.text(`Tarikh : ${formatMalayDate(minute.date)}`, marginX, y);
  y += 6;
  doc.text(`Masa : ${minute.time || '-'}`, marginX, y);
  y += 6;
  doc.text(`Tempat : ${minute.venue || '-'}`, marginX, y);
  y += 12;

  // Kehadiran Ahli Mesyuarat
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Kehadiran Ahli Mesyuarat', marginX, y);
  y += 8;

  // Hadir: Nama Ahli | Jawatan
  const col2X = marginX + 95;
  doc.setFontSize(10.5);
  doc.text('Hadir:  Nama Ahli', marginX, y);
  doc.text('Jawatan', col2X, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  const presentList = (minute.presentMembers || []).filter(
    (p) => p.name.trim() || p.position.trim()
  );
  if (presentList.length === 0) {
    doc.text('Tiada rekod kehadiran.', marginX + 2, y);
    y += 7;
  } else {
    presentList.forEach((p, idx) => {
      if (y > 268) {
        doc.addPage();
        y = 20;
      }
      const nameLines = doc.splitTextToSize(`${idx + 1}.  ${p.name}`, 88);
      const posLines = doc.splitTextToSize(p.position || '-', contentWidth - 95);
      doc.text(nameLines, marginX + 1, y);
      doc.text(posLines, col2X, y);
      y += Math.max(nameLines.length, posLines.length) * 5.2 + 2;
    });
  }

  y += 8;

  // Tidak hadir: Nama Ahli | Sebab Tidak Hadir
  const absentList = (minute.absentMembers || []).filter(
    (a) => a.name.trim() || a.reason.trim()
  );
  if (y > 250) {
    doc.addPage();
    y = 20;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Tidak hadir:  Nama Ahli', marginX, y);
  doc.text('Sebab Tidak Hadir', col2X, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  if (absentList.length === 0) {
    doc.text('Tiada (Semua ahli hadir).', marginX + 1, y);
    y += 8;
  } else {
    absentList.forEach((a, idx) => {
      if (y > 268) {
        doc.addPage();
        y = 20;
      }
      const nameLines = doc.splitTextToSize(`${idx + 1}.  ${a.name}`, 88);
      const reasonLines = doc.splitTextToSize(a.reason || '-', contentWidth - 95);
      doc.text(nameLines, marginX + 1, y);
      doc.text(reasonLines, col2X, y);
      y += Math.max(nameLines.length, reasonLines.length) * 5.2 + 2;
    });
  }

  // PAGE 2: Agenda + Table (BIL | PERKARA | TINDAKAN) + Disediakan oleh
  doc.addPage();
  y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 30);
  doc.text('Agenda:', marginX, y);
  y += 8;

  const sections = minute.sections || [];
  sections.forEach((sec) => {
    if (y > 262) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(sec.code, marginX, y);
    doc.text(sec.title, marginX + 12, y);
    y += 5.5;

    const nonEmptyItems = (sec.items || []).filter((it) => it && it.trim());
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    nonEmptyItems.forEach((itemText, idx) => {
      const subCode = `${sec.code.split('.')[0]}.${idx + 1}`;
      const wrapped = doc.splitTextToSize(itemText.trim(), contentWidth - 26);
      if (y + wrapped.length * 5 > 272) {
        doc.addPage();
        y = 20;
      }
      doc.text(subCode, marginX + 12, y);
      doc.text(wrapped, marginX + 24, y);
      y += wrapped.length * 5 + 1.5;
    });
    y += 2;
  });

  y += 6;

  // Bordered 3-Column Summary Table: BIL | PERKARA | TINDAKAN
  const colBilW = 16;
  const colTinW = 42;
  const colPerW = contentWidth - colBilW - colTinW;
  const xBil = marginX;
  const xPer = xBil + colBilW;
  const xTin = xPer + colPerW;

  const drawTableHeader = () => {
    doc.setDrawColor(40, 40, 50);
    doc.setLineWidth(0.35);
    doc.rect(xBil, y, colBilW, 8.5);
    doc.rect(xPer, y, colPerW, 8.5);
    doc.rect(xTin, y, colTinW, 8.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('BIL', xBil + colBilW / 2, y + 5.7, { align: 'center' });
    doc.text('PERKARA', xPer + colPerW / 2, y + 5.7, { align: 'center' });
    doc.text('TINDAKAN', xTin + colTinW / 2, y + 5.7, { align: 'center' });
    y += 8.5;
  };

  if (y > 240) {
    doc.addPage();
    y = 20;
  }
  drawTableHeader();

  sections.forEach((sec) => {
    const nonEmptyItems = (sec.items || []).filter((it) => it && it.trim());
    const bodyLines: string[] = [];
    nonEmptyItems.forEach((it, idx) => {
      const subCode = `${sec.code.split('.')[0]}.${idx + 1}`;
      const wrapped = doc.splitTextToSize(`${subCode}  ${it.trim()}`, colPerW - 6);
      bodyLines.push(...wrapped);
    });

    const actionLines = doc.splitTextToSize(sec.action?.trim() || '-', colTinW - 6);
    const perkaraHeight = 7 + bodyLines.length * 4.8 + 4;
    const actionHeight = actionLines.length * 4.8 + 8;
    const rowH = Math.max(18, perkaraHeight, actionHeight);

    if (y + rowH > 268) {
      doc.addPage();
      y = 20;
      drawTableHeader();
    }

    doc.setDrawColor(40, 40, 50);
    doc.setLineWidth(0.3);
    doc.rect(xBil, y, colBilW, rowH);
    doc.rect(xPer, y, colPerW, rowH);
    doc.rect(xTin, y, colTinW, rowH);

    // BIL centered vertically
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(sec.code, xBil + colBilW / 2, y + rowH / 2 + 1.5, {
      align: 'center',
    });

    // PERKARA bold heading + items
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(sec.tableHeading || sec.title, xPer + 3, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    if (bodyLines.length > 0) {
      doc.text(bodyLines, xPer + 3, y + 11.5);
    }

    // TINDAKAN centered horizontally
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(actionLines, xTin + colTinW / 2, y + 7, { align: 'center' });

    y += rowH;
  });

  // Disediakan oleh block
  if (y + 42 > 274) {
    doc.addPage();
    y = 22;
  } else {
    y += 12;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Disediakan oleh:', marginX, y);
  y += 6;

  if (minute.signatureDataUrl) {
    try {
      doc.addImage(minute.signatureDataUrl, 'PNG', marginX, y, 48, 17);
      y += 19;
    } catch {
      y += 14;
    }
  } else {
    y += 12;
    doc.text('...................................................', marginX, y);
    y += 5;
  }

  const signerName = minute.preparedByName || minute.preparedBy || 'Setiausaha';
  const signerTitle = minute.preparedByTitle || 'Setiausaha';
  doc.setFont('helvetica', 'bold');
  doc.text(`(${signerName})`, marginX, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(signerTitle, marginX, y);
  y += 5;
  doc.text(`Sidang Redaksi Maktab (SIRMA) ${session}`, marginX, y);

  addFooter(doc);
  doc.save(`MINIT_MESYUARAT_BKP_SIRMA_${session.replace('/', '-')}_BIL_${bil}_${year}.pdf`);
}

export async function generateArchiveBundlePdf(
  archives: ArchiveReport[],
  logoUrl = './logo-mrsm.webp'
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 18;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  const logoPng = await loadImageAsPngDataUrl(logoUrl);
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', marginX, y - 2, 20, 16);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(67, 18, 89);
  doc.text('KOMPILASI ARKIB AKTIVITI SIRMA 2027', pageWidth / 2 + 6, y + 4, {
    align: 'center',
  });
  doc.setFontSize(9.5);
  doc.setTextColor(80, 80, 95);
  doc.text(
    'Jawatankuasa Penerbitan Majalah Sintesis — Maktab Rendah Sains MARA Kuantan',
    pageWidth / 2 + 6,
    y + 10,
    { align: 'center' }
  );

  y += 18;
  doc.setDrawColor(67, 18, 89);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 8;

  archives.forEach((item, index) => {
    const summaryLines = doc.splitTextToSize(item.summary, contentWidth - 6);
    const detailLines = doc.splitTextToSize(item.details, contentWidth - 6);
    const blockH = 18 + summaryLines.length * 4.5 + detailLines.length * 4.5;

    if (y + blockH > 272) {
      doc.addPage();
      y = 18;
    }

    doc.setFillColor(248, 245, 252);
    doc.setDrawColor(215, 205, 225);
    doc.roundedRect(marginX, y, contentWidth, blockH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(67, 18, 89);
    doc.text(`${index + 1}. ${item.title}`, marginX + 3, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 115);
    doc.text(
      `Kategori: ${item.category}  |  Tarikh: ${formatMalayDate(item.date)}  |  Oleh: ${item.submittedBy}  |  ${
        item.verifiedBySuperAdmin ? 'DISAHKAN' : 'MENUNGGU PENGESAHAN'
      }`,
      marginX + 3,
      y + 11.5
    );

    doc.setFontSize(9);
    doc.setTextColor(35, 35, 45);
    doc.text(summaryLines, marginX + 3, y + 17);
    doc.setTextColor(70, 70, 85);
    doc.text(detailLines, marginX + 3, y + 17 + summaryLines.length * 4.5 + 1.5);

    y += blockH + 5;
  });

  addFooter(doc);
  doc.save('Kompilasi_Arkib_Aktiviti_SIRMA_2027.pdf');
}

export async function generateLandscapeTwoWeekCalendarPdf(
  twoWeekDates: string[],
  rangeLabel: string,
  tasks: TaskItem[],
  members: Member[],
  logoUrl = './logo-mrsm.webp'
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth(); // 297
  const pageHeight = doc.internal.pageSize.getHeight(); // 210
  const marginX = 10;
  const gridWidth = pageWidth - marginX * 2;
  const colW = gridWidth / 7;

  const logoPng = await loadImageAsPngDataUrl(logoUrl);
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', marginX, 7, 14, 11.5);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(67, 18, 89);
  doc.text('KALENDAR LANDSKAP 2 MINGGU — SIRMA MRSM KUANTAN 2027', marginX + 17, 12.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 105);
  doc.text(`Tempoh: ${rangeLabel}  |  Rujukan Takwim MRSM Kuantan 2027`, marginX + 17, 17.5);

  // Day headers
  const startY = 23;
  doc.setFillColor(67, 18, 89);
  doc.rect(marginX, startY, gridWidth, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  MALAY_DAYS_SHORT.forEach((d, idx) => {
    doc.text(d.toUpperCase(), marginX + idx * colW + colW / 2, startY + 5, {
      align: 'center',
    });
  });

  // 2 rows x 7 cols
  const rowH = (pageHeight - startY - 22) / 2;
  twoWeekDates.slice(0, 14).forEach((dateStr, i) => {
    const row = Math.floor(i / 7);
    const col = i % 7;
    const x = marginX + col * colW;
    const y = startY + 7.5 + row * rowH;

    const schoolEvents = getEventsForDate(dateStr);
    const dayTasks = tasks.filter((t) => t.date === dateStr);
    const meta = MRSM_DAY_META_2027[dateStr];

    const isCuti = schoolEvents.some((e) => e.category === 'cuti');
    const isExam = schoolEvents.some((e) => e.category === 'peperiksaan');
    const isWeekend = col >= 5;

    if (isCuti) {
      doc.setFillColor(243, 232, 255);
    } else if (isExam) {
      doc.setFillColor(255, 235, 238);
    } else if (isWeekend) {
      doc.setFillColor(241, 243, 245);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.setDrawColor(195, 185, 205);
    doc.rect(x, y, colW, rowH, 'FD');

    const dayNum = Number(dateStr.split('-')[2]);
    const monthNum = Number(dateStr.split('-')[1]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(67, 18, 89);
    doc.text(`${dayNum}/${monthNum}`, x + 2, y + 5.5);

    if (meta?.weekCycle || meta?.tags?.length) {
      const badgeStr = [meta.weekCycle, ...(meta.tags || [])].filter(Boolean).join(' ');
      doc.setFontSize(7);
      doc.setTextColor(180, 30, 60);
      doc.text(badgeStr, x + colW - 2, y + 5.5, { align: 'right' });
    }

    let curY = y + 10.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);

    schoolEvents.slice(0, 3).forEach((ev) => {
      if (curY > y + rowH - 12) return;
      doc.setTextColor(65, 55, 85);
      const lines = doc.splitTextToSize(`• ${ev.title}`, colW - 4);
      doc.text(lines.slice(0, 2), x + 2, curY);
      curY += Math.min(lines.length, 2) * 3.1 + 1;
    });

    dayTasks.slice(0, 3).forEach((t) => {
      if (curY > y + rowH - 4) return;
      const who = t.assigneeIds
        .map((id) => members.find((m) => m.id === id)?.name)
        .filter(Boolean)
        .join(',');
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(180, 90, 0);
      const lines = doc.splitTextToSize(`[SIRMA] ${t.programName} (${who})`, colW - 4);
      doc.text(lines.slice(0, 2), x + 2, curY);
      doc.setFont('helvetica', 'normal');
      curY += Math.min(lines.length, 2) * 3.1 + 1;
    });
  });

  addFooter(doc);
  doc.save(`Kalendar_2Minggu_Landskap_SIRMA_2027.pdf`);
}

export async function generateNotesReportPdf(
  notes: NoteItem[],
  generatedBy: string,
  logoUrl = './logo-mrsm.webp'
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 18;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  const logoPng = await loadImageAsPngDataUrl(logoUrl);
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', marginX, y - 2, 20, 16);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(67, 18, 89);
  doc.text('REKOD LAPORAN RUANG CATATAN SIRMA 2027', pageWidth / 2 + 6, y + 4, {
    align: 'center',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(80, 80, 95);
  doc.text(
    'Jawatankuasa Penerbitan Majalah Sintesis — Maktab Rendah Sains MARA Kuantan',
    pageWidth / 2 + 6,
    y + 10,
    { align: 'center' }
  );

  y += 18;
  doc.setDrawColor(67, 18, 89);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 6;

  doc.setFontSize(8.5);
  doc.setTextColor(70, 70, 85);
  doc.text(`Dijana Oleh: ${generatedBy}`, marginX, y);
  doc.text(`Jumlah Nota: ${notes.length}`, pageWidth - marginX, y, {
    align: 'right',
  });
  y += 7;

  notes.forEach((n, idx) => {
    const contentLines = doc.splitTextToSize(n.content, contentWidth - 8);
    const blockH = 21 + contentLines.length * 4.6;
    if (y + blockH > 274) {
      doc.addPage();
      y = 18;
    }

    doc.setFillColor(248, 245, 252);
    doc.setDrawColor(215, 205, 225);
    doc.roundedRect(marginX, y, contentWidth, blockH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(67, 18, 89);
    doc.text(`${idx + 1}. ${n.title}`, marginX + 4, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(95, 95, 110);
    doc.text(
      `Kategori: ${n.category}  |  Untuk Tindakan: ${
        n.targetAudience || 'Semua Ahli SIRMA'
      }`,
      marginX + 4,
      y + 11
    );
    doc.text(
      `Penulis: ${n.authorName}  |  Tarikh: ${formatMalayDate(n.createdAt)}`,
      marginX + 4,
      y + 15.5
    );

    doc.setFontSize(9);
    doc.setTextColor(30, 30, 40);
    doc.text(contentLines, marginX + 4, y + 21);

    y += blockH + 4.5;
  });

  addFooter(doc);
  doc.save('Rekod_Laporan_Catatan_SIRMA_2027.pdf');
}
