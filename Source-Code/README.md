# Weavora — Indian Traditional Textile & Tamil Nadu Handloom Heritage

Weavora is a full-stack web application built with **React + TypeScript + Tailwind CSS v4** on the frontend and **Node.js + Express + SQLite (`node:sqlite`)** on the backend.

## Features

- **Home & Global Search**: Hero showcase, live archive metrics, Tamil Nadu & pan-India spotlights, and instant search across weaves, motifs, clusters, and fibers.
- **Indian Traditional Textiles & Tamil Nadu Collection**: 20+ GI-tagged and traditional weaves including Kanchipuram Silk, Chettinad Kandangi, Madurai Sungudi, Bhavani Jamakkalam, Kovai Kora Cotton, Salem Venpattu, Toda Poothkuli, Thirubuvanam Silk, Negamam Cotton, Arni Silk, Banarasi Brocade, Patan Patola, Kashmir Kani Pashmina, and Assam Muga Silk.
- **Textile Pattern Gallery**: Custom SVG motif visualizations with detailed symbolism, weaving technique, historical era, and natural dye palettes.
- **Interactive Indian Textile Map**: Pan-India and Tamil Nadu cluster zoom views with clickable weaving cluster pins.
- **Traditional Weaving Techniques & History**: Step-by-step loom breakdowns (Korvai & Petni, Double Ikat, Kadwa Brocade, Sungudi Tie-Resist) and a 4,500-year timeline from Indus Valley & Sangam Tamilakam to the GI era.
- **Master Artisans & Festival Collection**: Profiles of master weavers and ceremonial collections for Thai Pongal, Deepavali, Navratri, Muhurtham Weddings, and Durga Puja / Bihu.
- **Comparison Studio, Educational Quiz & Learning Resources**: Side-by-side 3-textile comparison, scored heritage quiz with explanations, and curated study guides/glossary.
- **Auth, User Dashboard, Favorites, Profile, Feedback & Admin Dashboard**: Full JWT auth (`ananya@weavora.in` / `weavora123`, Admin `admin@weavora.in` / `admin123`), persistent favorites, profile editing, feedback submission, and curator admin controls.

## Quick Start

```powershell
cd Source-Code
npm.cmd run build
npm.cmd test
npm.cmd run start        # Serves API + built frontend at http://localhost:4000
```

Or run development servers with hot reload:

```powershell
cd Source-Code
npm.cmd run dev          # Express API (:4000) + Vite dev server (:5173)
```
