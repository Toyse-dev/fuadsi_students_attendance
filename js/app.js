import { loadDB, saveDB } from './storage.js?v=3';
import { downloadPDF } from './pdf.js?v=3';

const SCHOOL_NAME = "Federal University of Agriculture and Development Studies, Iragbiji (FUADSI)";

let db = loadDB();
let currentDept = null;
let currentSession = null; // {dept, courseName, date, present:Set}
let page = 1; const PER_PAGE = 50;

const $ = id => document.getElementById(id);

function renderDepts(){
  const list = $('deptList'); if(!list) return;
  const names = Object.keys(db.departments);
  list.innerHTML = names.length? names.map(n=>{
    const d=db.departments[n];
    return `<div class="card" style="display:flex;justify-content:space-between;align-items:center"><div><b>${n}</b><br><span class="badge">${d.students?.length||0} students</span> ${d.sessions?.length?`<span class="badge">${d.sessions.length} sessions</span>`:''}</div><button class="btn" onclick="openDept('${n}')">Open →</button></div>`
  }).join('') : '<p>No department yet. Create one below.</p>';
}

window.openDept = (name)=>{
  const dept = db.departments[name];
  const entered = prompt(`Enter passcode for ${name}:`);
  if (entered !== dept.passcode) {
    alert('Wrong passcode. Only Class Rep can open this.');
    return;
  }
  currentDept = name;
  $('deptView').style.display='block';
  $('deptTitle').textContent = name;
  $('courseName').value = db.departments[name].lastCourse || '';
  // Resume check
  const saved = db.departments[name].draft;
  if(saved){
    if(confirm(`You have an unfinished attendance for ${saved.courseName} on ${saved.date}. Continue from where you stopped?`)){
      currentSession = {dept:name, courseName:saved.courseName, date:saved.date, present:new Set(saved.present)};
      $('sessionArea').style.display='block';
      renderStudents();
      return;
    }
  }
  renderStudents();
  $('sessionArea').style.display='none';
};

window.createDept = ()=>{
  const name = $('newDeptName').value.trim();
  const pass = $('newDeptPass').value.trim();
  if (!name) return alert('Enter department name');
  if (db.departments[name]) return alert('Department already exists');
  db.departments[name] = {passcode: pass || '1234', school: SCHOOL_NAME, students: [], sessions: [], draft: null, lastCourse: ''};
  saveDB(db); renderDepts(); alert(`Department ${name} created! Passcode: ${pass || '1234'}`);
};

window.addStudent = ()=>{
  if(!currentDept) return alert('Open a department first');
  const name=$('stuName').value.trim(), reg=$('stuReg').value.trim().toUpperCase(), phone=$('stuPhone').value.trim();
  if(!name||!reg) return alert('Name + JAMB Reg required');
  const dept=db.departments[currentDept];
  if(dept.students.find(s=>s.reg===reg)) return alert('Reg number already exists');
  dept.students.push({name, reg, phone}); saveDB(db); renderStudents();
  $('stuName').value=''; $('stuReg').value=''; $('stuPhone').value='';
};

window.importCSV = ()=>{
  if(!currentDept) return alert('Open department');
  const text=$('csvInput').value.trim(); if(!text) return alert('Paste CSV: Name,Reg,Phone per line');
  const lines=text.split('\n'); let added=0;
  const dept=db.departments[currentDept];
  lines.forEach(line=>{
    const [name,reg,phone]=line.split(',').map(s=>s?.trim());
    if(name&&reg&&!dept.students.find(s=>s.reg===reg.toUpperCase())){ dept.students.push({name,reg:reg.toUpperCase(),phone:phone||''}); added++; }
  });
  saveDB(db); renderStudents(); alert(`Added ${added} students`);
};

window.startSession = ()=>{
  if(!currentDept) return;
  const courseName=$('courseName').value.trim(); if(!courseName) return alert('Enter course name e.g. MTH 201');
  const date=$('sessionDate').value || new Date().toISOString().slice(0,10);
  currentSession={dept:currentDept, courseName, date, present:new Set()};
  db.departments[currentDept].lastCourse=courseName;
  saveDraft();
  $('sessionArea').style.display='block'; renderStudents();
};

function saveDraft(){
  if(!currentDept||!currentSession) return;
  db.departments[currentDept].draft={courseName:currentSession.courseName, date:currentSession.date, present:[...currentSession.present]};
  saveDB(db);
}

window.togglePresent = (reg, checked)=>{
  if(checked) currentSession.present.add(reg); else currentSession.present.delete(reg);
  saveDraft(); updateProgress();
};

function updateProgress(){
  const dept=db.departments[currentDept];
  const total=dept.students.length;
  const done=currentSession? currentSession.present.size:0;
  const el=$('progressText'); if(el) el.textContent=`${done} / ${total} marked present • Auto-saved`;
  const bar=$('progressBar'); if(bar) bar.style.width = total? (done/total*100)+'%':'0%';
}

function renderStudents(){
  const wrap=$('studentTable'); if(!wrap||!currentDept) return;
  const dept=db.departments[currentDept];
  const q=($('searchInput')?.value||'').toLowerCase();
  let list=dept.students.filter(s=> s.name.toLowerCase().includes(q) || s.reg.toLowerCase().includes(q));
  const totalPages=Math.max(1, Math.ceil(list.length/PER_PAGE));
  if(page>totalPages) page=totalPages;
  const slice=list.slice((page-1)*PER_PAGE, page*PER_PAGE);
  wrap.innerHTML = slice.map((s,i)=>{
    const checked = currentSession?.present.has(s.reg)?'checked':'';
    const disabled = currentSession? '' : 'disabled';
    return `<tr><td>${(page-1)*PER_PAGE+i+1}</td><td>${s.name}</td><td>${s.reg}</td><td>${s.phone||''}</td><td><input type="checkbox" class="check" ${checked} ${disabled} onchange="togglePresent('${s.reg}', this.checked)"></td><td><button class="icon-btn edit" title="Edit student" onclick="editStudent('${s.reg}')">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
    </svg></button> <button class="icon-btn delete" title="Delete student" onclick="deleteStudent('${s.reg}')">
    <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg></button></td></tr>`
  }).join('') || '<tr><td colspan="5">No students. Add students above.</td></tr>';
  $('pageInfo').textContent=`Page ${page} of ${totalPages} • ${list.length} students`;
  updateProgress();
}

window.nextPage=()=>{page++; renderStudents()};
window.prevPage=()=>{if(page>1)page--; renderStudents()};
window.onSearch=()=>{page=1; renderStudents()};

window.finishAndDownload = async ()=>{
  if(!currentSession) return alert('Start session first');
  const dept=db.departments[currentDept];
  const ok = confirm(`Download PDF for ${currentSession.courseName}? After download, this session will be deleted from the app to free memory.`);
  if(!ok) return;
  await downloadPDF({schoolName: SCHOOL_NAME, dept: currentDept, courseName: currentSession.courseName, date:currentSession.date, students: dept.students, presentSet: currentSession.present});
  // Memory management: delete draft after export
  dept.sessions.push({courseName:currentSession.courseName, date:currentSession.date, total:dept.students.length, present:currentSession.present.size, exportedAt:new Date().toISOString()});
  dept.draft=null; currentSession=null;
  saveDB(db); renderDepts(); renderStudents();
  $('sessionArea').style.display='none';
  alert('PDF opened. Session deleted from app to save memory. History kept only as count.');
};

window.exportBackup = ()=>{
  const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='attendance-backup.json'; a.click();
};

renderDepts();
if($('sessionDate')) $('sessionDate').value=new Date().toISOString().slice(0,10);

// Save where rep stopped if window closes
window.addEventListener("beforeunload", () => {
  saveDraft();
  saveDB(db);
});

window.editStudent = (reg) => {
  const dept = db.departments[currentDept];
  const s = dept.students.find(x => x.reg === reg);
  const newName = prompt("Edit Name:", s.name);
  if (newName == null) return; // Cancelled
  const newReg = prompt("Edit JAMB Reg No:", s.reg);
  if (newReg === null) return; // Cancelled
  // Check duplicate reg
  if (newReg.trim().toUpperCase() !== reg && dept.students.find(x => x.reg === newReg.trim().toUpperCase())) {
    return alert("That Reg Number already exists");
  }
  s.name = newName.trim();
  s.reg = newReg.trim().toUpperCase();
  saveDB(db); renderStudents();
};

window.deleteStudent = (reg) => {
  if (!confirm("Delete this student?")) return;
  const dept = db.departments[currentDept];
  dept.students = dept.students.filter(s => s.reg !== reg);
  // Also remove from current session if present
  if(currentSession) currentSession.present.delete(reg);
  saveDB(db); saveDraft(); renderStudents();
}
