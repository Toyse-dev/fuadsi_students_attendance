// pdf.js - Generates PDF with school logo as watermark background
// Uses window.print + printable HTML so it works offline, no heavy library.
// Logo: put your school logo at assets/logo.png - it will be used as watermark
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
  // Try to load logo
  let logoDataUrl='';
  try{
    const res = await fetch('assets/logo.png');
    if(res.ok){ const blob = await res.blob(); logoDataUrl = await new Promise(r=>{ const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(blob)}); }
  }catch(e){}
  const html = buildPrintableHTML({...data, logoDataUrl});
  const w = window.open('', '_blank');
  w.document.write(html); w.document.close();
  setTimeout(()=>{ w.focus(); w.print(); }, 400);
  return true;
}
