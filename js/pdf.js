// pdf.js - Generates PDF with school logo as watermark background
// Uses window.print + printable HTML so it works offline, no heavy library.
export function buildPrintableHTML({schoolName, dept, courseName, date, students, presentSet, logoDataUrl}){
  const rows = students.map((s,i)=>{
    const present = presentSet.has(s.reg) ? 'Present' : 'Absent';
    const mark = present==='Present' ? '✓' : '—';
    return `<tr><td>${i+1}</td><td>${s.name}</td><td>${s.reg}</td><td>${s.phone||''}</td><td style="text-align:center;font-weight:800;color:${present==='Present'?'#0E4F0E':'#999'}">${mark} ${present}</td></tr>`
  }).join('');
  const presentCount = students.filter(s=>presentSet.has(s.reg)).length;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    @page{size:A4;margin:0}
    body{margin:0;font-family:Arial,sans-serif;color:#252525}
    .watermark{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:0;opacity:.08}
    .watermark img{width:520px;height:520px;object-fit:contain}
    .sheet{position:relative;z-index:1;padding:36px 42px}
    .top{display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #0E4F0E;padding-bottom:12px}
    .top h1{margin:0;color:#106010;font-size:22px}
    .top p{margin:2px 0;color:#666;font-size:12px}
    .meta{margin:18px 0;background:#F2F7F2;border-left:5px solid #259c29;padding:12px 14px}
    .meta b{color:#0E4F0E}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th{background:#0E4F0E;color:#fff;padding:10px;text-align:left}
    td{padding:9px 10px;border-bottom:1px solid #ddd}
    .footer{margin-top:18px;display:flex;justify-content:space-between;font-size:12px;color:#555;border-top:1px solid #ddd;padding-top:10px}
  </style></head><body>
  <div class="watermark">${logoDataUrl?`<img src="${logoDataUrl}">`:''}</div>
  <div class="sheet">
    <div class="top"><div><h1>${schoolName}</h1><p>ATTENDANCE SHEET</p></div><div style="text-align:right"><b>${dept}</b><br>${date}</div></div>
    <div class="meta"><b>Department:</b> ${dept} &nbsp; | &nbsp; <b>Course:</b> ${courseName} &nbsp; | &nbsp; <b>Date:</b> ${date} &nbsp; | &nbsp; <b>Total:</b> ${students.length} &nbsp; | &nbsp; <b>Present:</b> ${presentCount} &nbsp; | &nbsp; <b>Absent:</b> ${students.length-presentCount}</div>
    <table><thead><tr><th>S/N</th><th>Full Name</th><th>JAMB Reg No</th><th>Phone</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="footer"><span>Generated: ${new Date().toLocaleString()}</span></div>
  </div></body></html>`;
}
export async function downloadPDF(data){
  const { schoolName, dept, courseName, date, students, presentSet } = data;

  // 1. Try load logo - if it fails, we still continue, no crash
  let logoDataUrl = null;
  try{
    const res = await fetch('assets/logo.png');
    if(res.ok){
      const blob = await res.blob();
      logoDataUrl = await new Promise(r=>{
        const fr = new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(blob);
      });
    }
  }catch(e){ console.log('Logo not found, continuing without it'); }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const presentCount = students.filter(s=>presentSet.has(s.reg)).length;
  const absentCount = students.length - presentCount;

  // Header on EVERY page
    const header = (data) => {
    const doc = data.doc;

    // Watermark: MUCH more faded + smaller + centered ---
    if(logoDataUrl){
      try{
        // Save state, set very low opacity, draw, restore
        doc.saveGraphicsState();
        doc.setGState(new doc.GState({opacity: 0.07})); // 0.07 = very faint, was 0.08 before but now with save/restore it works
        doc.addImage(logoDataUrl, 'PNG', 65, 110, 80, 80);
        doc.restoreGraphicsState();
      }catch(e){
        // If GState fails on this browser, draw without opacity but smaller
        try{ doc.addImage(logoDataUrl, 'PNG', 65, 110, 80, 80); }catch(e2){}
      }
    }

    // lines so nothing collides ---
    doc.setFillColor(14,79,14);
    doc.rect(0,0,210,24,'F'); // taller bar: 24mm instead of 18mm

    doc.setTextColor(255,255,255);
    // smaller font, centered, wraps if too long
    doc.setFont('helvetica','bold');
    doc.setFontSize(10);
    // If school name is too long, shrink it
    let schoolText = schoolName.toUpperCase();
    if(schoolText.length > 55){
      doc.setFontSize(8.5);
    }
    doc.text(schoolText, 105, 10, {align:'center'});

    // - on its own line, centered, no collision
    doc.setFont('helvetica','normal');
    doc.setFontSize(8);
    doc.setTextColor(220,255,220); // light green, softer
    doc.text('ATTENDANCE SHEET', 105, 17, {align:'center'});

    // Meta box - pushed down because bar is taller
    doc.setTextColor(37,37,37);
    doc.setFontSize(10);
    doc.text(`Department: ${dept}`, 14, 32);
    doc.text(`Course: ${courseName}`, 14, 38);
    doc.text(`Date: ${date}`, 14, 44);
    doc.setFont('helvetica','bold');
    doc.text(`Total: ${students.length}  |  Present: ${presentCount}  |  Absent: ${absentCount}`, 14, 50); // was 44, now 50
    doc.setDrawColor(37,156,41); doc.setLineWidth(0.8);
    doc.line(14,53,196,53);
  };

  // --- Table ---
  const rows = students.map((s,i)=>[
    i+1,
    s.name,
    s.reg,
    s.phone || '-',
    presentSet.has(s.reg) ? 'Present' : 'Absent'
  ]);

  const tableOptions = {
  head: [['S/N','Full Name','JAMB Reg No','Phone','Status']],
  body: rows,
  startY: 58,
  margin: { top: 58, bottom: 20 },
  headStyles: { fillColor: [14,79,14], textColor: 255, fontSize: 9 },
  bodyStyles: { fontSize: 9 },
  alternateRowStyles: { fillColor: [242,247,242] },
  didDrawPage: header,
  didParseCell: (d)=>{
    if(d.column.index===4){
      d.cell.styles.fontStyle = 'bold';
      d.cell.styles.textColor = d.cell.raw === 'Present' ? [14,79,14] : [150,150,150];
    }
  }
};

// Support both old (doc.autoTable) and new (autoTable(doc)) APIs
if(typeof doc.autoTable === 'function'){
  doc.autoTable(tableOptions);
} else if(typeof window.autoTable === 'function'){
  window.autoTable(doc, tableOptions);
} else if(window.jspdf && typeof window.jspdf.autoTable === 'function'){
  window.jspdf.autoTable(doc, tableOptions);
} else {
  alert('PDF library failed to load. Check internet and refresh. Your attendance is still saved, you can try again.');
  throw new Error('autoTable not loaded - check script tags in index.html');
}

  // --- Footer on last page: Signatures + Page numbers ---
  const pageCount = doc.getNumberOfPages();
  for(let i=1;i<=pageCount;i++){
    doc.setPage(i);
    doc.setFontSize(8); doc.setTextColor(100,100,100);
    doc.text(`Page ${i} of ${pageCount}  |  Generated: ${new Date().toLocaleString()}`, 14, 287);
    if(i===pageCount){
      const y = (doc.lastAutoTable?.finalY || 270) + 12;
      doc.setFontSize(12); doc.setTextColor(37,37,37);
      // doc.text('Class Rep Signature: ____________________', 14, y);
      // doc.text('Lecturer Signature: ____________________', 110, y);
    }
  }

  // --- REAL DOWNLOAD - No window.open, no print dialog ---
  const fileName = `${dept}_${courseName}_${date}_Attendance.pdf`.replace(/[^a-zA-Z0-9_-]/g,'_');
  doc.save(fileName); // This triggers a proper download, never 0MB
  return true;
}
