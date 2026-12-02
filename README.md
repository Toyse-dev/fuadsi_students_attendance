# Uni Attendance

A lightweight, offline-first university attendance management system built with pure HTML, CSS, and Vanilla JavaScript. Designed to handle large student lists (10,000+ records) seamlessly in the browser without requiring a backend server, database, or build tools.

## Features

1. **Zero Dependencies & No Build Step:** Built strictly with Vanilla JS, HTML5, and CSS3 for instant loading and easy maintenance.
2. **Offline-First Storage:** Uses `localStorage` to store departments, student rosters, and active attendance sessions locally without an internet connection.
3. **High Performance:** Built-in pagination smoothly manages up to 10,000+ student records without UI lag.
4. **Custom Branded PDF Exports:** Generates clean, printable attendance sheets featuring your institution's header details, course info, session date, and a subtle background logo watermark.
5. **Smart Memory Management:** Automatically clears temporary session drafts once a PDF is exported while retaining session counts to keep browser storage lightweight.
6. **JSON Data Backup:** Export and restore full application data anytime via JSON files.

## Project Structure

```text
├── index.html          # Main application layout and structure
├── _redirects          # Netlify routing configuration
├── netlify.toml        # Netlify build and deployment settings
├── css/
│   └── style.css       # Custom styling and institution theme variables
├── js/
│   ├── storage.js      # LocalStorage state management and JSON backup logic
│   ├── pdf.js          # PDF generation, headers, and watermark rendering
│   └── app.js          # Core UI logic, pagination, and session auto-save
└── assets/
    └── logo.png        # Institution logo used in PDF headers and watermarks
```

## Getting Started

Because browsers restrict loading local image assets (like `logo.png` for PDF watermarks) over the `file://` protocol, it is recommended to run the app through a local development server.

### Running Locally

1. Clone the repository and navigate into the project folder:
   ```bash
   git clone https://github.com/Toyse-dev/fuadsi_students_attendance.git
   cd fuadsi_students_attendance
   ```

2. Start a local server using Node (`npx`) or VS Code Live Server:
   ```bash
   npx serve .
   ```

3. Open `http://localhost:3000` in your browser.

## Customization

### Adding Your Institution Logo

1. Prepare your logo as a transparent `.png` file.
2. Rename it to `logo.png` and place it inside the `assets/` directory (`assets/logo.png`).
3. The logo will automatically appear at the top of generated PDFs and as a faint watermark (`0.08` opacity) behind the attendance table. *(If omitted, PDFs will still generate cleanly without the image).*

### Theme Colors

Brand colors are defined as CSS variables at the top of `css/style.css` and can be adjusted to match any institution:

```css
--primary: #0E4F0E;
--logo-text: #106010;
--link: #106010;
--link-hover: #eb7343;
--topbar-bg: #333333;
--header-bg: #FFFFFF;
--footer-bg: #171717;
```

## Deployment

Since this is a static web application, it can be hosted for free on any static site provider:

* **Netlify / Cloudflare Pages:** Connect this GitHub repository for automatic deployments on every push (already configured with `netlify.toml` and `_redirects`).
* **GitHub Pages:** Go to repository **Settings > Pages**, select the `main` branch, and save.
* **Vercel:** Run `npx vercel` in the project root directory.

## Roadmap

* [ ] Migrate storage to **IndexedDB** to support 50,000+ student records.
* [ ] Optional **Supabase** integration for multi-device cloud synchronization.

<!-- I WILL ADD THIS LATER WHEN I STOP CHANGING CODE: Cache-Control = "public, max-age=31536000, immutable" -->
<!-- Adding it to netlify.toml for NETLIFY to Keep this JS/CSS for 1 year, and don't ever check for a new version. -->
