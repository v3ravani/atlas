# Atlas - Geospatial Intelligence Platform

An interactive, high-density 3D global intelligence platform that aggregates real-time metrics, telemetry, and geopolitical events. The platform displays real-time aviation vectors, satellite orbital paths, maritime AIS ship transponders, military bases, seismic alerts, nuclear reactors, and oil refineries on a 3D digital twin of the Earth.

---

## Abstract

**Atlas** is a geospatial command-and-control dashboard designed for high-information-density monitoring. By combining automated orbital mechanics calculation (SGP4), live flight tracking (OpenSky API), maritime vessel routes (AIS feeds), and real-time news indexing, Atlas builds an active situational picture. The application features a split-pane interface: a 3D viewport powered by CesiumJS, and a console sidebar featuring a Bloomberg-style live news terminal and telemetry inspectors.

---

## Table of Contents

- [Abstract](#abstract)
- [Detailed Features](#detailed-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Detailed API Specifications](#detailed-api-specifications)
- [Missile Range Simulator Architecture](#missile-range-simulator-architecture)
- [Detailed Project Structure](#detailed-project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Usage Guide](#usage-guide)
- [Supported Layers](#supported-layers)
- [Performance Optimizations](#performance-optimizations)
- [License](#license)

---

## Detailed Features

### 1. Live 3D Globe Visualizations
- Powered by CesiumJS utilizing WebGL. Batch renders thousands of billboards, polyline vectors, and labels on a high-fidelity WGS84 ellipsoid model.
- Supports dynamic terrain meshes, real-world solar lighting orientation, and atmosphere scattering halos.

### 2. Orbital Telemetry Calculations
- Automatically propagates active satellite trajectories.
- Utilizes **SGP4 (Simplified General Perturbations 4)** orbital models with real-time Two-Line Element (TLE) feeds from CelesTrak.
- Displays computed footprint coverage radiuses on the surface and draws the projected orbital path.

### 3. Infinite Flight Simulator (Aviation Vectors)
- Integrates the **OpenSky Network REST API** to poll real aircraft positions.
- Integrates an active **local physics simulator** generating 350+ commercial, private, and military flights traveling between 20 global hubs.
- Propagates coordinates in real time (every second) using heading, velocity, and cosine latitude scales to bypass API rate limits (HTTP 429).
- Re-calculates flight paths and headings dynamically as planes reach their destinations.

### 4. AIS Maritime Tracking
- Queries the **Fintraffic Digitraffic AIS API** to fetch real vessel coordinates in the Baltic Sea, expanded to support up to 600 concurrent live vessels.
- Employs 45+ fallback merchant tankers and naval combatants stationed at global chokepoints (e.g. Suez, Malacca, Panama, Hormuz).

### 5. Bloomberg-Style Markets Terminal
- High-density monospace tabular panel showing equity indices and digital assets.
- Live ticking values updating every 3 seconds with flashing red/green visual state indicators.
- Embedded SVG sparkline graphs plotting the recent historical trend.
- Standard Bloomberg ticker designations (e.g. `SENSEX:IND`, `XBT:CUR`).

### 6. Geopolitical News & RSS Feeds
- Operations feed compiling RSS alerts from Reuters World and defense news repositories.
- Custom priority parsing highlighting breaking events and military movements.

### 7. Search Console & Command Center
- Keyboard-accessible console (`Ctrl + K`) querying cities, airports, satellites, flights, and coordinates.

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
Ingests [missiles.json](file:///c:/Users/ravan/Desktop/2609atlas/missiles.json) containing 100 historical, modern, and next-generation weapons with fields:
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

## Detailed Project Structure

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
    │   │   │   └── CesiumGlobe.tsx # WebGL canvas, borders styler, target crosshair, range circles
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

## Installation

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.11+)
- Git

### 2. Backend Setup
```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows (Command Prompt/PowerShell):
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup
```bash
# Navigate to the frontend directory
cd ../frontend

# Install node dependencies
npm install
```

---

## Environment Variables

### Frontend (`frontend/.env` - optional)
```env
VITE_API_URL=http://localhost:8000
```

### Backend (`backend/.env` - optional)
```env
PORT=8000
HOST=0.0.0.0
```

---

## Running the Project

Both servers must run concurrently for local operation.

### 1. Start the Backend API
Run inside the activated virtual environment in the `backend` folder:
```bash
python -m uvicorn api.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Start the Frontend Dev Server
Run from the `frontend` folder:
```bash
npm run dev
```
Open **[http://localhost:3000/](http://localhost:3000/)** in your browser.

---

## Usage Guide

- **Camera Navigation**:
  - **Left Click + Drag**: Pan the globe.
  - **Right Click + Drag / Scroll Wheel**: Zoom.
  - **Middle Click / Control + Left Click**: Orbit and tilt.
- **Toggle Layers**: Toggle layers in the left sidebar menu (Aviation, Satellites, Maritime, Military).
- **Search Modal**: Press `Ctrl + K` to trigger the query dialogue.
- **Missile Simulator**: Click the rocket launcher icon in the right sidebar toolbar. Select a system, move the target crosshair, and click to view reach limits. Click "Reset Simulation" in the HUD to clear.
- **Bloomberg Terminal**: Click the trend icon in the right sidebar toolbar to monitor global equity indices and spot metals.

---

## Supported Layers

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
