# Uni Attendance - Proper Project (Vanilla JS, No Framework)

## Why Vanilla JS (not Next.js/Tailwind) for YOU
You already know Node + CSS + Vanilla JS. Next.js would add build steps, server, and learning stress.
This project is:
- **Fast:** No build, no framework. Opens instantly. Pagination handles 10,000 students.
- **Offline:** Works without internet after first load. Uses localStorage.
- **No DB stress:** No MongoDB, no SQL. Departments = keys in one JSON object.

## Project Structure - Learn one file at a time
1. `index.html` - Layout + school colours
2. `css/style.css` - All your school colours as CSS variables (from website)
3. `js/storage.js` - How we save without DB
4. `js/pdf.js` - How PDF is built: logo watermark + heading (Dept, Course, Date)
5. `js/app.js` - Main logic: departments, students, sessions, auto-save

## School Logo on PDF - IMPORTANT
1. Get your school logo PNG (transparent background is best)
2. Rename it to `logo.png`
3. Put it in `assets/logo.png` (replace the placeholder)
4. Done. PDF will use it as faint watermark background + it will show in heading.
If logo is missing, PDF still works, just without watermark.

## PDF Heading - What you asked for
Top of PDF:
- School Name (from input)
- Department (e.g. Mathematics)
- Course Name (e.g. MTH 201) - you type it when starting session
- Date - you pick it
- Logo watermark behind table (opacity 0.08 so it's readable)

## How to run locally
Option A (simplest, no Node needed):
- Double-click `index.html` - but PDF logo may be blocked by browser. Better use server.

Option B (with Node, recommended):
```bash
npx serve .
# or
node -e "require('http').createServer((req,res)=>{let f=req.url==='/'?'index.html':req.url.slice(1); require('fs').readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.end(d)}})}).listen(3000,()=>console.log('http://localhost:3000'))"
```
Open http://localhost:3000

## Deploy FREE (pick one)
- **Vercel:** `npm i -g vercel` -> `vercel` -> deploy. Free.
- **Netlify Drop:** Drag this folder to app.netlify.com/drop
- **Cloudflare Pages:** Connect GitHub, free.
- **GitHub Pages:** Push to GitHub, enable Pages.

## Memory Management
- After PDF download, draft session is deleted (`draft=null`).
- Only history count is kept, not full list. That's how we free memory.
- Backup: Export Backup JSON button saves everything if you want.

## Next steps for you (do in order)
1. Upload your real logo.png and test PDF
2. Add your real department + 5 real students, do a test session
3. Show class rep, get feedback
4. Later: Add IndexedDB for 50k+ students, or Supabase if you need multi-phone sync.

## Colours used (from your school site)
--primary: rgb(14,79,14) #0E4F0E
--topbar-bg #333333, --header-bg #FFFFFF, --logo-text #106010, --link #106010, --link-hover #eb7343, --footer-bg #171717
