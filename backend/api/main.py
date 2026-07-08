import sys
import os
import json
import urllib.request
# Add project root path to sys.path to allow running uvicorn from any working directory
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import threading
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from backend.services.satellite_service import SatelliteService
from backend.services.aircraft_service import AircraftService
from backend.services.earthquake_service import EarthquakeService
from backend.services.news_service import NewsService
from backend.services.maritime_service import MaritimeService

app = FastAPI(title="ATLAS Geospatial Intelligence Platform API", version="2.0")

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Services
satellite_service = SatelliteService()
aircraft_service = AircraftService()
earthquake_service = EarthquakeService()
news_service = NewsService()
maritime_service = MaritimeService()

# Load Curated Static Databases
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
AIRPORTS_DB = []
MILITARY_DB = []
NUCLEAR_DB = []
CONFLICTS_DB = []

# Load static files helper
try:
    with open(os.path.join(DATA_DIR, "airports.json"), "r", encoding="utf-8") as f:
        AIRPORTS_DB = json.load(f)
    with open(os.path.join(DATA_DIR, "military_installations.json"), "r", encoding="utf-8") as f:
        MILITARY_DB = json.load(f)
    with open(os.path.join(DATA_DIR, "nuclear_facilities.json"), "r", encoding="utf-8") as f:
        NUCLEAR_DB = json.load(f)
    with open(os.path.join(DATA_DIR, "conflicts.json"), "r", encoding="utf-8") as f:
        CONFLICTS_DB = json.load(f)
except Exception as e:
    print(f"Error loading curated static databases: {e}")

# Country Borders GeoJSON download & cache logic
BORDERS_URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson"
BORDERS_CACHE_PATH = os.path.join(DATA_DIR, "borders.geojson")
BORDERS_GEOJSON = {"type": "FeatureCollection", "features": []}

def initialize_borders():
    global BORDERS_GEOJSON
    # Check if local file exists and is valid
    if os.path.exists(BORDERS_CACHE_PATH) and os.path.getsize(BORDERS_CACHE_PATH) > 10000:
        try:
            with open(BORDERS_CACHE_PATH, "r", encoding="utf-8") as f:
                BORDERS_GEOJSON = json.load(f)
            print("Loaded country borders from local cache.")
            return
        except Exception as e:
            print(f"Error loading borders.geojson from cache: {e}")
            
    # Fetch from Natural Earth repository on GitHub
    try:
        print("Downloading country borders GeoJSON from Natural Earth CDNs...")
        headers = {"User-Agent": "Mozilla/5.0"}
        req = urllib.request.Request(BORDERS_URL, headers=headers)
        with urllib.request.urlopen(req, timeout=30) as response:
            content = response.read()
            parsed = json.loads(content.decode("utf-8"))
            if parsed.get("type") == "FeatureCollection":
                BORDERS_GEOJSON = parsed
                with open(BORDERS_CACHE_PATH, "wb") as f:
                    f.write(content)
                print("Downloaded and cached country borders GeoJSON successfully.")
    except Exception as e:
        print(f"Failed to download country borders: {e}. Using empty borders fallback.")

# Run borders downloader in background
threading.Thread(target=initialize_borders, daemon=True).start()


# In-memory database of major countries and cities for search flyTo support
COUNTRIES_DB = [
    {"name": "United States", "type": "Country", "lat": 37.0902, "lon": -95.7129},
    {"name": "Canada", "type": "Country", "lat": 56.1304, "lon": -106.3468},
    {"name": "United Kingdom", "type": "Country", "lat": 55.3781, "lon": -3.4360},
    {"name": "France", "type": "Country", "lat": 46.2276, "lon": 2.2137},
    {"name": "Germany", "type": "Country", "lat": 51.1657, "lon": 10.4515},
    {"name": "Japan", "type": "Country", "lat": 36.2048, "lon": 138.2529},
    {"name": "Australia", "type": "Country", "lat": -25.2744, "lon": 133.7751},
    {"name": "India", "type": "Country", "lat": 20.5937, "lon": 78.9629},
    {"name": "China", "type": "Country", "lat": 35.8617, "lon": 104.1954},
    {"name": "Brazil", "type": "Country", "lat": -14.2350, "lon": -51.9253},
    {"name": "Russia", "type": "Country", "lat": 61.5240, "lon": 105.3188},
    {"name": "South Africa", "type": "Country", "lat": -30.5595, "lon": 22.9375},
    {"name": "South Korea", "type": "Country", "lat": 35.9078, "lon": 127.7669},
    {"name": "Italy", "type": "Country", "lat": 41.8719, "lon": 12.5674},
    {"name": "Spain", "type": "Country", "lat": 40.4637, "lon": -3.7492},
]

CITIES_DB = [
    {"name": "New York", "type": "City", "lat": 40.7128, "lon": -74.0060},
    {"name": "Los Angeles", "type": "City", "lat": 34.0522, "lon": -118.2437},
    {"name": "London", "type": "City", "lat": 51.5074, "lon": -0.1278},
    {"name": "Paris", "type": "City", "lat": 48.8566, "lon": 2.3522},
    {"name": "Tokyo", "type": "City", "lat": 35.6762, "lon": 139.6503},
    {"name": "Sydney", "type": "City", "lat": -33.8688, "lon": 151.2093},
    {"name": "Mumbai", "type": "City", "lat": 19.0760, "lon": 72.8777},
    {"name": "Beijing", "type": "City", "lat": 39.9042, "lon": 116.4074},
    {"name": "Moscow", "type": "City", "lat": 55.7558, "lon": 37.6173},
    {"name": "Cape Town", "type": "City", "lat": -33.9249, "lon": 18.4241},
    {"name": "Seoul", "type": "City", "lat": 37.5665, "lon": 126.9780},
    {"name": "Rome", "type": "City", "lat": 41.9028, "lon": 12.4964},
]

@app.get("/api/health")
def health_check():
    return {
        "status": "ok", 
        "satellites_loaded": len(satellite_service.get_all_satellites()),
        "aircraft_loaded": len(aircraft_service.get_all_aircraft()),
        "earthquakes_loaded": len(earthquake_service.get_all_earthquakes())
    }

# ----------------- Satellites Layer -----------------
@app.get("/api/satellites")
def get_satellites():
    return satellite_service.get_all_satellites()

@app.get("/api/satellites/{norad_id}")
def get_satellite_detail(norad_id: str, lat: float = None, lon: float = None):
    detail = satellite_service.get_satellite_detail(norad_id, lat, lon)
    if not detail:
        raise HTTPException(status_code=404, detail="Satellite not found")
    return detail

@app.get("/api/satellites/{norad_id}/orbit")
def get_satellite_orbit(norad_id: str):
    orbit = satellite_service.get_satellite_orbit(norad_id)
    if not orbit:
        raise HTTPException(status_code=404, detail="Satellite orbit data not available")
    return orbit

# ----------------- Aircraft Layer -----------------
@app.get("/api/aircraft")
def get_aircraft():
    return aircraft_service.get_all_aircraft()

@app.get("/api/aircraft/{icao24}")
def get_aircraft_detail(icao24: str):
    detail = aircraft_service.get_aircraft_detail(icao24)
    if not detail:
        raise HTTPException(status_code=404, detail="Aircraft not found")
    return detail

@app.get("/api/aircraft/{icao24}/route")
def get_aircraft_route(icao24: str):
    return aircraft_service.get_aircraft_route(icao24)

# ----------------- Airports Layer -----------------
@app.get("/api/airports")
def get_airports():
    return AIRPORTS_DB

# ----------------- Military Installations Layer -----------------
@app.get("/api/military")
def get_military():
    return MILITARY_DB

# ----------------- Country Borders -----------------
@app.get("/api/borders")
def get_borders():
    return BORDERS_GEOJSON

# ----------------- Missile Simulation Layer -----------------
@app.get("/api/missiles")
def get_missiles():
    missiles_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "missiles.json")
    if os.path.exists(missiles_path):
        try:
            with open(missiles_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to read missiles.json: {e}")
    raise HTTPException(status_code=404, detail="missiles.json not found")


# ----------------- Nuclear Facilities Layer -----------------
@app.get("/api/nuclear")
def get_nuclear():
    return NUCLEAR_DB

# ----------------- Earthquakes Layer -----------------
@app.get("/api/earthquakes")
def get_earthquakes():
    return earthquake_service.get_all_earthquakes()

# ----------------- Conflict Zones Layer -----------------
@app.get("/api/conflicts")
def get_conflicts():
    return CONFLICTS_DB

# ----------------- Maritime Layer -----------------
@app.get("/api/maritime")
def get_maritime():
    return maritime_service.get_all_ships()

# ----------------- RSS World News Feed -----------------
@app.get("/api/news")
def get_news():
    return news_service.get_all_articles()

# ----------------- Live Aggregated Statistics -----------------
@app.get("/api/stats")
def get_stats():
    return {
        "satellites": len(satellite_service.get_all_satellites()),
        "aircraft": len(aircraft_service.get_all_aircraft()),
        "airports": len(AIRPORTS_DB),
        "earthquakes": len(earthquake_service.get_all_earthquakes()),
        "conflicts": len(CONFLICTS_DB),
        "nuclear": len(NUCLEAR_DB),
        "maritime": len(maritime_service.get_all_ships()),
        "last_update": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    }

# ----------------- Global Intelligent Search -----------------
@app.get("/api/search")
def search(q: str = Query(..., min_length=1)):
    q_lower = q.lower()
    
    # 1. Satellites
    sats = satellite_service.get_all_satellites()
    sat_results = []
    for s in sats:
        if q_lower in s["name"].lower() or q_lower in str(s["id"]):
            sat_results.append({
                "id": s["id"],
                "name": s["name"],
                "type": "Satellite",
                "lat": s["lat"],
                "lon": s["lon"],
                "country": s["country"],
                "launch_year": s["launch_year"]
            })
            if len(sat_results) >= 15:
                break
                
    # 2. Aircraft
    aircraft_list = aircraft_service.get_all_aircraft()
    aircraft_results = []
    for a in aircraft_list:
        if q_lower in a["callsign"].lower() or q_lower in a["country"].lower():
            aircraft_results.append({
                "id": a["icao24"],
                "name": f"Flight {a['callsign']}",
                "type": "Aircraft",
                "lat": a["lat"],
                "lon": a["lon"],
                "country": a["country"]
            })
            if len(aircraft_results) >= 15:
                break
                
    # 3. Airports
    airport_results = []
    for ap in AIRPORTS_DB:
        if q_lower in ap["name"].lower() or q_lower in ap["icao"].lower() or q_lower in ap["iata"].lower() or q_lower in ap["country"].lower():
            airport_results.append({
                "id": ap["id"],
                "name": ap["name"],
                "type": "Airport",
                "lat": ap["lat"],
                "lon": ap["lon"],
                "country": ap["country"],
                "icao": ap["icao"],
                "iata": ap["iata"]
            })
            if len(airport_results) >= 15:
                break

    # 4. Military Installations
    military_results = []
    for m in MILITARY_DB:
        if q_lower in m["name"].lower() or q_lower in m["country"].lower():
            military_results.append({
                "id": m["id"],
                "name": m["name"],
                "type": "Military Installation",
                "lat": m["lat"],
                "lon": m["lon"],
                "country": m["country"]
            })
            if len(military_results) >= 15:
                break

    # 5. Nuclear Facilities
    nuclear_results = []
    for n in NUCLEAR_DB:
        if q_lower in n["name"].lower() or q_lower in n["country"].lower():
            nuclear_results.append({
                "id": n["id"],
                "name": n["name"],
                "type": "Nuclear Facility",
                "lat": n["lat"],
                "lon": n["lon"],
                "country": n["country"]
            })
            if len(nuclear_results) >= 15:
                break

    # 6. Earthquakes
    earthquake_list = earthquake_service.get_all_earthquakes()
    earthquake_results = []
    for e in earthquake_list:
        if q_lower in e["location"].lower() or q_lower in str(e["magnitude"]):
            earthquake_results.append({
                "id": e["id"],
                "name": f"M{e['magnitude']} Earthquake - {e['location']}",
                "type": "Earthquake",
                "lat": e["lat"],
                "lon": e["lon"],
                "magnitude": e["magnitude"]
            })
            if len(earthquake_results) >= 15:
                break

    # 7. Conflicts & Civil War Zones
    conflict_results = []
    for c in CONFLICTS_DB:
        if q_lower in c["region"].lower() or q_lower in c["country"].lower() or q_lower in c["type"].lower():
            conflict_results.append({
                "id": c["id"],
                "name": f"{c['type']}: {c['region']} ({c['country']})",
                "type": "Conflict Zone",
                "lat": c["lat"],
                "lon": c["lon"],
                "country": c["country"]
            })
            if len(conflict_results) >= 15:
                break

    # 7.5 Ships
    ships = maritime_service.get_all_ships()
    ship_results = []
    for s in ships:
        if q_lower in s["name"].lower() or q_lower in s["country"].lower() or q_lower in s["vessel_type_name"].lower() or q_lower in str(s["mmsi"]):
            ship_results.append({
                "id": s["id"],
                "name": f"{s['name']} ({s['vessel_type_name']})",
                "type": s["type"],
                "lat": s["lat"],
                "lon": s["lon"],
                "country": s["country"]
            })
            if len(ship_results) >= 15:
                break

    # 8. Standard Countries Centroids
    country_results = []
    for c in COUNTRIES_DB:
        if q_lower in c["name"].lower():
            country_results.append({
                "id": f"country-{c['name'].replace(' ', '-').lower()}",
                "name": c["name"],
                "type": "Country",
                "lat": c["lat"],
                "lon": c["lon"]
            })
            
    # 9. Standard Cities Coordinates
    city_results = []
    for city in CITIES_DB:
        if q_lower in city["name"].lower():
            city_results.append({
                "id": f"city-{city['name'].replace(' ', '-').lower()}",
                "name": city["name"],
                "type": "City",
                "lat": city["lat"],
                "lon": city["lon"]
            })
            
    return {
        "query": q,
        "results": {
            "satellites": sat_results,
            "aircraft": aircraft_results,
            "airports": airport_results,
            "military": military_results,
            "nuclear": nuclear_results,
            "earthquakes": earthquake_results,
            "conflicts": conflict_results,
            "ships": ship_results,
            "countries": country_results,
            "cities": city_results
        }
    }
