// storage.js - IndexedDB wrapper, no external DB needed
// We use localStorage for simplicity + speed for MVP. For 10k+ students, this still works.
// Upgrade path: swap this file to IndexedDB without touching other files.
const DB_KEY = 'uni_attendance_v1';
export function loadDB(){
  try{ return JSON.parse(localStorage.getItem(DB_KEY)) || {departments:{}} }catch(e){ return {departments:{}} }
}
export function saveDB(db){ localStorage.setItem(DB_KEY, JSON.stringify(db)); }
export function getDept(db, name){ return db.departments[name] }
