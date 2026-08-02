# Atlas - Geospatial Intelligence Platform

An interactive, high-density 3D global intelligence platform that aggregates real-time metrics, telemetry, and live feeds. The platform displays real-time aviation vectors, satellite orbital paths, maritime AIS ship transponders, military bases, seismic alerts, nuclear reactors, data centers, and oil refineries on a 3D digital twin of the Earth.

---

## Abstract

**Atlas** is a geospatial command-and-control dashboard designed for high-information-density monitoring. By combining automated orbital mechanics calculations (SGP4), live flight tracking (OpenSky API), maritime vessel routes (AIS feeds), and real-time news indexing, Atlas builds an active situational picture. The application features a split-pane interface: a 3D viewport powered by CesiumJS, and a console sidebar featuring a Bloomberg-style live news terminal and telemetry inspectors.

---

## Table of Contents

- [Abstract](#abstract)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [External APIs & Data Sources](#external-apis--data-sources)
- [Technology Stack](#technology-stack)
- [Detailed API Specifications](#detailed-api-specifications)
- [Missile Range Simulator Architecture](#missile-range-simulator-architecture)
- [Project Directory Structure](#project-directory-structure)
- [System Setup & Installation](#system-setup--installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Usage Guide](#usage-guide)
- [Supported Telemetry Layers](#supported-telemetry-layers)
- [Performance & Rendering Optimizations](#performance--rendering-optimizations)
- [Contributions](#contributions)
- [License](#license)

---

## Key Features

### 1. Live 3D Globe Visualizations
- Powered by CesiumJS utilizing WebGL. Batch renders thousands of billboards, polyline vectors, and labels on a high-fidelity WGS84 ellipsoid model.
- Supports dynamic terrain meshes, real-world solar lighting orientation, and atmosphere scattering halos.
- Country land borders are rendered with a custom thin red stroke layout clamped to the ground.

### 2. Orbital Telemetry Calculations
- Automatically propagates active satellite trajectories.
- Utilizes **SGP4 (Simplified General Perturbations 4)** orbital models with real-time Two-Line Element (TLE) feeds from CelesTrak.
- Displays computed footprint coverage radiuses on the surface and draws the projected orbital path.

### 3. Flight Telemetry (Aviation Vectors)
- Integrates the **OpenSky Network REST API** to poll real aircraft positions.
- Propagates coordinates in real time (every second) using heading, velocity, and cosine latitude scales to bypass API rate limits (HTTP 429).
- Re-calculates flight paths and headings dynamically as planes reach their destinations.

### 4. AIS Maritime Tracking
- Queries the **Fintraffic Digitraffic AIS API** to fetch real vessel coordinates in the Baltic Sea, expanded to support up to 600 concurrent live vessels.
- Employs fallback merchant tankers and naval combatants stationed at global chokepoints (e.g. Suez, Malacca, Panama, Hormuz).

### 5. Bloomberg-Style Markets Terminal
- High-density monospace tabular panel showing equity indices and digital assets.
- Live ticking values updating every 3 seconds with flashing red/green visual state indicators.
- Embedded SVG sparkline graphs plotting the recent historical trend.
- Standard Bloomberg ticker designations (e.g. `SENSEX:IND`, `XBT:CUR`).

### 6. Geopolitical News & RSS Feeds
- Operations feed compiling RSS alerts from international news repositories.
- Custom priority parsing highlighting breaking events and military movements.

### 7. Search Console & Command Center
- Keyboard-accessible console (`Ctrl + K`) querying cities, airports, satellites, flights, and coordinates.

### 8. 3D Vector Drawing Tools
- Integrated floating HUD sub-toolbar attached to the right vertical toolbar.
- **6 Vector Tools**: Freehand Pencil, Straight Line, Polyline, Rectangle, Polygon, Circle.
- **Styling & Controls**: Live color palette, stroke width, fill opacity, undo/redo stack, clear all, and `localStorage` persistence (`atlas_drawings_v1`).
- **Terrain Clamping**: Clamped to 3D surface terrain (`HeightReference.CLAMP_TO_GROUND`) with live circular radius ($km/m$) and surface area ($sq\ km$) HUD metrics.

### 9. Tactical Markers & Drag-and-Drop Symbols
- **20+ Professional Map Symbols**: Pin, Flag, Star, Checkpoint, Observation, Camera, Airport, Hospital, School, Factory, Warehouse, Power Plant, Port, Fuel, Warning, Police, Fire Station, Home, Office, Custom Label.
- **Direct HTML5 Drag & Drop**: Drag any symbol directly from the side drawer onto the 3D globe canvas to drop at exact coordinates without dialogs or textboxes.
- **1-Click Placement & Live Dragging**: Click symbol for instant crosshair placement or click-and-hold placed markers on the globe to reposition in real time (`atlas_tactical_markers_v1`).

### 10. Automated Target Area Analysis & OpenStreetMap Overpass API
- **Automated Trigger**: Completing a Circle drawing automatically calculates center coordinates, radius ($km$), surface area ($sq\ km$), and opens the Target Area Analysis panel.
- **0ms Instant Local Scan**: Immediately populates active local entities (Airports, Military Installations, Nuclear Facilities, Earthquakes, Conflicts, Ships, Aircraft, Satellites, Refineries) within the circle boundary with 0ms lag.
- **Background Overpass OSM Querying**: Queries live OpenStreetMap nodes/ways for Hospitals, Schools, Universities, Police Stations, Fire Stations, Pharmacies, Banks, Fuel Stations, Ports, Power Plants, and Dams using a 3-second `AbortController` timeout.
- **Interactive Grouped List & FlyTo**: Displays detected mapped entities grouped by category with distance from circle center ($km$) and smooth 3D camera FlyTo capability.

---

## System Architecture

Atlas is structured as a decoupled client-server application:

```mermaid
graph TD
    A[React Client - Vite] -->|HTTPS Requests| B[FastAPI Backend]
    A -->|Static Assets / Local Search| C[Local Datasets]
    B -->|Fetch TLE / SGP4 Propagation| D[Satellite Feeds]
    B -->|OpenSky API REST| E[Aviation Feeds]
    B -->|USGS GeoJSON| F[Earthquake Feeds]
    B -->|RSS Feeds Parser| G[News Sources]
    B -->|AIS Scraping / API| H[Maritime Feeds]
```

- **Frontend**: Renders the 3D canvas, manages mouse screen-space actions, handles HUD state overrides, and formats details sheets.
- **Backend**: Asynchronously pools external APIs, manages position interpolation loops, and exposes cached REST endpoints.

---

## External APIs & Data Sources

Atlas relies on a series of open APIs and spatial feeds to aggregate real-time data:

| Dataset / Layer | Provider / API Source | Endpoint URL | Fetch Frequency | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Local POIs** | OpenStreetMap Overpass | `https://overpass-api.de/api/interpreter` | On Demand (3s Timeout) | Hospitals, Schools, Police, Fire Stations, Banks, Fuel, Ports, Power Plants within circle. |
| **Satellites** | CelesTrak | `https://celestrak.org/NORAD/elements/gp.php` | Daily / Cached | Pulls active Three-Line Elements (TLEs) for orbit propagation. |
| **Aircraft** | OpenSky Network | `https://opensky-network.org/api/states/all` | Every 20 seconds | Live transponder state vectors (coordinate, heading, speed). |
| **Maritime Ships** | Fintraffic Digitraffic | `https://api.digitraffic.fi/api/v1/metadata/vessels` | Every 60 seconds | Live Baltic transponder telemetry and vessel metadata. |
| **Earthquakes** | USGS (Seismic) | `https://earthquake.usgs.gov/earthquakes/feed/...` | Every 60 seconds | Magnitude 4.5+ global earthquake feeds. |
| **Geopolitics** | RestCountries & World Bank | `https://api.worldbank.org/v2/country/...` | On Demand | Macroeconomic metrics (GDP, Inflation, Military Expenditure). |
| **News RSS Feeds** | BBC, Al Jazeera, etc. | Various RSS feeds | Every 5 minutes | Parsing breaking international operations and world news. |
| **Country Borders** | Natural Earth Vector | GitHub Raw GeoJSON | Cached locally | Coordinates for rendering country boundary lines. |

---

## Technology Stack

### Frontend
- **React (v19)**: Reactive UI rendering.
- **TypeScript**: Complete coordinate, dataset, and entity type-safety.
- **CesiumJS (v1.143)**: 3D map canvas renderer.
- **TailwindCSS**: CSS glassmorphic panel styling.
- **React Icons / Framer Motion**: UI assets and panel slide transitions.

### Backend
- **Python (v3.11+)**
- **FastAPI**: Endpoint handler.
- **Uvicorn**: ASGI web server.
- **SGP4 & Skyfield**: Satellite trajectory mathematical models.

---

## Detailed API Specifications

The FastAPI backend exposes the following REST endpoints:

### 1. Missile List
*   **Path**: `GET /api/missiles`
*   **Response Schema**: `List[Missile]`
    ```json
    [
      {
        "id": 1,
        "name": "BrahMos (Base Variant)",
        "country": "India / Russia",
        "type": "Supersonic Cruise Missile",
        "range_km": 290
      }
    ]
    ```

### 2. Country Borders GeoJSON
*   **Path**: `GET /api/borders`
*   **Response Schema**: `GeoJSON FeatureCollection`
    *   Returns country outline features cached from Natural Earth datasets. Outlines are formatted as `MultiLineString` or `Polygon`.

### 3. Live Aircraft Telemetry
*   **Path**: `GET /api/aircraft`
*   **Response Schema**: `List[Aircraft]`
    ```json
    [
      {
        "id": "sim0001",
        "callsign": "BAW128",
        "airline": "British Airways",
        "aircraft_type": "Boeing 777-300ER",
        "registration": "G-STBA",
        "icao24": "sim0001",
        "origin": "LHR",
        "destination": "JFK",
        "lat": 45.12,
        "lon": -38.45,
        "alt": 11200,
        "speed": 880,
        "heading": 265,
        "vertical_rate": 0.0,
        "country": "United Kingdom",
        "last_update": "2026-07-08 14:15:30 UTC"
      }
    ]
    ```

### 4. Active Satellites
*   **Path**: `GET /api/satellites`
*   **Response Schema**: `List[SatelliteDetail]`
    *   Returns orbital data propagated using SGP4, including current coordinates, apogee, perigee, inclination, period, coverage footprint, and orbital paths.

### 5. AIS Maritime Vessels
*   **Path**: `GET /api/maritime`
*   **Response Schema**: `List[Ship]`
    ```json
    [
      {
        "id": "suez-cargo-2",
        "name": "CMA CGM GALAXY",
        "mmsi": 228386800,
        "type": "Cargo Ship",
        "lat": 24.32,
        "lon": 37.15,
        "speed": 15.6,
        "heading": 325,
        "country": "France",
        "destination": "Genoa",
        "vessel_type_name": "Container Ship"
      }
    ]
    ```

### 6. Geopolitical News Feed
*   **Path**: `GET /api/news`
*   **Response Schema**: `List[NewsArticle]`
    *   Compiles feed articles parsed from international news sources.

### 7. Earthquakes
*   **Path**: `GET /api/earthquakes`
*   **Response Schema**: `List[Earthquake]`
    *   Returns seismic events mapped from the live USGS catalog.

### 8. Live Database Statistics
*   **Path**: `GET /api/stats`
*   **Response Schema**: `LiveStatistics`
    ```json
    {
      "satellites": 1026,
      "aircraft": 350,
      "airports": 30,
      "earthquakes": 35,
      "conflicts": 12,
      "nuclear": 15,
      "last_update": "14:20:00 Z"
    }
    ```

---

## Missile Range Simulator Architecture

The Missile Simulator is designed as a tactical tool mapping weapon threat range circles.

### 1. Database Specifications
Ingests `missiles.json` containing 100 historical, modern, and next-generation weapons with fields:
- `name`: Tectonic designation (e.g. `Agni-V`, `Trident II`, `Iskander-M`).
- `country`: Mapped sovereign operators.
- `type`: Category profile (ICBM, SRBM, SLBM, Hypersonic Cruise).
- `range_km`: The operational payload radius.

### 2. Interaction Workflow

```
[Engage Button (Right Sidebar)] ➔ [Select System Modal] ➔ [Toggle Placement Mode]
                                                                    │
[Render Geodesic Circle & Center Camera] 🡄 [Globe Click] 🡄 [Cursor Crosshair Tracker]
```

1.  **Selection**: The user launches the simulator via the missile button in the right sidebar toolbar.
2.  **Safety Screen Override**: React toggles `isSimActive` to true. Standard layers (satellites, flights, etc.) are overridden with empty arrays `[]` in the props, and `layerState` is set to `false` to isolate the viewer.
3.  **Cursor Tracking**: A Cesium `ScreenSpaceEventHandler` tracks mouse movements across the 3D globe. It intersects screen positions with the ellipsoid using `camera.pickEllipsoid(movement.endPosition)`. A CallbackProperty updates a ghost crosshair billboard at the intersection coordinates.
4.  **Deployment**: On mouse-click, the handler fetches the exact latitude/longitude. It places a 3D launcher marker and draws a semi-transparent red circle of range.
5.  **HUD Control**: A bottom dashboard HUD displays active coordinates, targets, and provides a **Reset Simulation** button to clear entities and restore all layer maps.

### 3. Geodesic Ellipsoidal Math
Using standard Euclidean circles on flat maps introduces severe projection distortions (e.g. Mercator distance stretching near poles). To achieve perfect accuracy, Atlas calculates circular boundaries as true **geodesics (great-circle curves)** conforming to the WGS84 Earth ellipsoid.
- Cesium’s `ellipse` geometry computes vertices by propagating geodesic lines outward at constant distances from the center point over the curved ellipsoid.
- The `semiMajorAxis` and `semiMinorAxis` are set to `range_km * 1000` meters.
- The heights are clamped to the terrain utilizing `HeightReference.CLAMP_TO_GROUND` to conform to surface elevations.

---

## Project Directory Structure

```text
2609atlas/
├── backend/
│   ├── .venv/                     # Python Virtual Environment
│   ├── api/
│   │   └── main.py                # REST endpoints, CORS configurations, borders load
│   ├── services/
│   │   ├── satellite_service.py   # TLE parser, SGP4 propagation logic
│   │   ├── aircraft_service.py    # OpenSky API client + 350-flight hub simulator
│   │   ├── maritime_service.py    # Baltic ship ingestion (600 limit) + fallbacks
│   │   ├── earthquake_service.py  # USGS crawler
│   │   └── news_service.py        # RSS parser
│   ├── data/                      # Backend static databases
│   │   ├── airports.json          # 30 major airport hubs coordinates
│   │   ├── conflicts.json         # Geopolitical conflict flashpoints
│   │   ├── military_installations.json
│   │   └── nuclear_facilities.json
│   └── requirements.txt           # fastapi, uvicorn, sgp4, skyfield
├── missiles.json                  # Catalog of 100 missiles (range, classification)
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── globe/
    │   │   │   └── CesiumGlobe.tsx # WebGL canvas, borders outlines, target crosshair, range circles
    │   │   ├── search/
    │   │   │   └── SearchModal.tsx # Command console (Ctrl+K)
    │   │   └── sidebar/
    │   │       ├── Sidebar.tsx     # Tabbed inspector panel, Bloomberg terminal markets grid
    │   │       └── LayerManager.tsx# Active layers manager
    │   ├── services/
    │   │   ├── api.ts              # Axios/Fetch API client and type interfaces
    │   │   └── tradeRoutes.ts      # Static oil refineries & trade route polylines
    │   ├── App.tsx                 # Main layout, HUD widgets, reactive state overrides
    │   └── index.css               # Bloomberg theme colors, CSS variables
    ├── package.json                # React 19, CesiumJS, Lucide icons, Vite
    └── vite.config.ts              # Vite configurations
```

---

## System Setup & Installation

Follow these steps to set up the repository locally.

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **Python** (v3.11 or higher)
- **Git**

### 2. Backend Setup
1. Open your terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create a virtual environment:
   ```bash
   python -m venv .venv
   ```
3. Activate the virtual environment:
   - **Windows (CMD)**:
     ```cmd
     .venv\Scripts\activate.bat
     ```
   - **Windows (PowerShell)**:
     ```powershell
     .venv\Scripts\Activate.ps1
     ```
   - **macOS/Linux**:
     ```bash
     source .venv/bin/activate
     ```
4. Install all dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install node dependencies:
   ```bash
   npm install
   ```

---

## Environment Variables

The project runs using standard local environment variables. By default, it connects to local hosts.

### Frontend (`frontend/.env` - optional)
```env
VITE_API_URL=http://localhost:8000
```

### Backend (`backend/.env` - optional)
```env
PORT=8000
HOST=127.0.0.1
```

---

## Running the Project

Both servers must run concurrently.

### 1. Start the Backend API
In your backend terminal (with the virtual environment active):
```bash
python -m uvicorn api.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Start the Frontend Dev Server
In your frontend terminal:
```bash
npm run dev
```

The application is now running. Open your browser and navigate to **[http://localhost:3000/](http://localhost:3000/)**.

---

## Usage Guide

- **Camera Navigation**:
  - **Left Click + Drag**: Pan the globe.
  - **Right Click + Drag / Scroll Wheel**: Zoom in/out.
  - **Middle Click / Control + Left Click**: Orbit and tilt the camera.
- **Toggle Layers**: Toggle layers in the left sidebar menu (Aviation, Satellites, Maritime, Military).
- **Search Modal**: Press `Ctrl + K` to trigger the query dialogue.
- **Missile Simulator**: Click the rocket launcher icon in the right sidebar toolbar. Select a system, move the target crosshair, and click to view reach limits. Click "Reset Simulation" in the HUD to clear.
- **3D Drawing Mode**: Click the pencil icon on the right vertical toolbar to open vector drawing controls. Select Pencil, Line, Polyline, Rectangle, Polygon, or Circle. Drawing a Circle automatically initiates **Target Area Analysis**.
- **Tactical Symbols**: Click the map pin icon on the right vertical toolbar to open 20+ tactical map symbols. Drag any symbol directly onto the globe, or click a symbol for crosshair placement mode. Hold down left click on any placed symbol on the globe to drag and move it across terrain.
- **Bloomberg Terminal**: Click the trend icon in the right sidebar toolbar to monitor global equity indices and spot metals.

---

## Supported Telemetry Layers

### Satellites
Active orbits calculated using SGP4. Selection draws full orbital projection ellipses.

### Aircraft
Tracks commercial flights, cargo jets, and military planes.

### Military Installations
Airfields, naval yards, and command hubs.

### Earthquakes
Pulls USGS feeds categorized by magnitude (Minor, Moderate, Major).

### Nuclear Facilities
Operational nuclear power grids.

### Oil Refineries
Industrial oil refineries showing barrel processing stats (bpd).

### Marine Routes
Dashed shipping corridors and naval patrol vectors clamped to sea level.

---

## Performance & Rendering Optimizations

- **Billboard Collection Instancing**: Hundreds of flight vectors, ship trackers, and satellite markers are batched within single Cesium `BillboardCollection` loops, eliminating standard entity construction latency.
- **Primitive Polyline Buffering**: Country border geometries bypass standard high-overhead GeoJSON entity loaders, instead converting multi-line polygons directly into primitives for lightweight rendering.
- **Frame-Rate Throttling**: The render loop yields GPU threads when no state ticks or user interaction triggers are active.

---

## Contributions

We welcome contributions to the Atlas platform! To submit your improvements:

1. **Fork the Repository**: Create a personal copy of the repository on GitHub.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit Changes**: Make clear, well-structured, and documented commits.
4. **Push & Create PR**: Push your branch to GitHub and open a Pull Request (PR) explaining the change.

### Coding Guidelines
- **TypeScript**: Ensure all new types are properly documented and resolved.
- **Style Rules**: Style adjustments must maintain the dark, glassmorphic layout theme.

---

## Developer

- **Name**: Viraj Ravani
- **LinkedIn**: [linkedin.com/in/virajravani](https://linkedin.com/in/virajravani)
- **Portfolio**: [v3ravani.github.io](https://v3ravani.github.io)
- **GitHub**: [github.com/v3ravani](https://github.com/v3ravani)

---

## License

This project is licensed under the MIT License. See the LICENSE file for details.
