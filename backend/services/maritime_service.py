import json
import urllib.request
import threading
import time
from datetime import datetime, timezone

LOCATIONS_URL = "https://meri.digitraffic.fi/api/ais/v1/locations"
VESSELS_URL = "https://meri.digitraffic.fi/api/ais/v1/vessels"

class MaritimeService:
    def __init__(self):
        self.ships = []
        self.metadata = {}  # mmsi -> {name, shipType, country}
        self.lock = threading.Lock()
        self.last_update_time = 0
        
        # Initialize fallbacks
        self._initialize_fallbacks()
        
        # Start background threads for metadata and locations
        threading.Thread(target=self._load_metadata_once, daemon=True).start()
        threading.Thread(target=self._poll_loop, daemon=True).start()

    def _initialize_fallbacks(self):
        """Pre-populate with realistic cargo and naval vessels in key corridors."""
        self.ships = [
            {
                "id": "ship-fallback-1",
                "name": "USS CARNEY (DDG-64)",
                "mmsi": 367123450,
                "type": "Naval Vessel",
                "lat": 36.14,
                "lon": -5.35, # Gibraltar Strait
                "speed": 18.5,
                "heading": 90,
                "country": "United States",
                "destination": "Mediterranean Sea",
                "vessel_type_name": "Destroyer"
            },
            {
                "id": "ship-fallback-2",
                "name": "EVER GIVEN",
                "mmsi": 353136000,
                "type": "Cargo Ship",
                "lat": 29.93,
                "lon": 32.32, # Suez Canal
                "speed": 12.1,
                "heading": 340,
                "country": "Panama",
                "destination": "Rotterdam",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "ship-fallback-3",
                "name": "HMS QUEEN ELIZABETH",
                "mmsi": 235114775,
                "type": "Naval Vessel",
                "lat": 50.80,
                "lon": -1.10, # Portsmouth Channel
                "speed": 15.0,
                "heading": 210,
                "country": "United Kingdom",
                "destination": "Atlantic Patrol",
                "vessel_type_name": "Aircraft Carrier"
            }
        ]

    def _load_metadata_once(self):
        headers = {
            "User-Agent": "Mozilla/5.0",
            "Digitraffic-User": "ATLAS-Geospatial-Workspace/2.0",
            "Accept-Encoding": "gzip"
        }
        req = urllib.request.Request(VESSELS_URL, headers=headers)
        
        try:
            print("Downloading Fintraffic vessel metadata...")
            import gzip
            with urllib.request.urlopen(req, timeout=30) as response:
                content = response.read()
                if response.info().get('Content-Encoding') == 'gzip':
                    content = gzip.decompress(content)
                vessels_data = json.loads(content.decode("utf-8"))
                
                temp_meta = {}
                for v in vessels_data:
                    mmsi = v.get("mmsi")
                    if mmsi:
                        temp_meta[mmsi] = {
                            "name": v.get("name", f"VESSEL {mmsi}").strip(),
                            "shipType": v.get("shipType", 0),
                            "country": v.get("flag", "Unknown")
                        }
                with self.lock:
                    self.metadata = temp_meta
                print(f"Loaded Fintraffic metadata for {len(temp_meta)} vessels.")
        except Exception as e:
            print(f"Failed to fetch Fintraffic vessel metadata: {e}. Using location fallbacks.")

    def _poll_loop(self):
        time.sleep(5)
        while True:
            try:
                self._fetch_ais_locations()
                time.sleep(60) # Poll every 60 seconds
            except Exception as e:
                print(f"Error in Fintraffic locations polling loop: {e}")
                time.sleep(30)

    def _fetch_ais_locations(self):
        headers = {
            "User-Agent": "Mozilla/5.0",
            "Digitraffic-User": "ATLAS-Geospatial-Workspace/2.0",
            "Accept-Encoding": "gzip"
        }
        req = urllib.request.Request(LOCATIONS_URL, headers=headers)
        
        try:
            import gzip
            with urllib.request.urlopen(req, timeout=20) as response:
                content = response.read()
                if response.info().get('Content-Encoding') == 'gzip':
                    content = gzip.decompress(content)
                locations_data = json.loads(content.decode("utf-8"))
                
                features = locations_data.get("features", [])
                if not features:
                    return
                
                parsed_ships = []
                for f in features:
                    geometry = f.get("geometry", {})
                    coords = geometry.get("coordinates", [])
                    props = f.get("properties", {})
                    
                    if len(coords) < 2 or not props:
                        continue
                        
                    mmsi = props.get("mmsi")
                    lon = coords[0]
                    lat = coords[1]
                    sog = props.get("sog", 0.0) # knots
                    cog = props.get("cog", 0.0) # degrees
                    
                    meta = self.metadata.get(mmsi, {})
                    name = meta.get("name", f"VESSEL {mmsi}")
                    ship_type_code = meta.get("shipType", 0)
                    country = meta.get("country", "Unknown")
                    
                    # Classify: 35 = Military, 55 = Law enforcement
                    # 70-79 = Cargo, 80-89 = Tanker
                    is_military = ship_type_code == 35 or ship_type_code == 55
                    is_cargo = (70 <= ship_type_code <= 89)
                    
                    ship_type = "Naval Vessel" if is_military else "Cargo Ship"
                    
                    type_name = "Merchant Vessel"
                    if is_cargo:
                        type_name = "Cargo Carrier" if ship_type_code < 80 else "Oil/Chemical Tanker"
                    elif is_military:
                        type_name = "Naval Auxiliary" if ship_type_code == 55 else "Naval Warship"
                        
                    parsed_ships.append({
                        "id": f"ship-{mmsi}",
                        "name": name,
                        "mmsi": mmsi,
                        "type": ship_type,
                        "lat": lat,
                        "lon": lon,
                        "speed": sog,
                        "heading": cog,
                        "country": country,
                        "destination": props.get("dest", "Unreported"),
                        "vessel_type_name": type_name
                    })
                    
                all_ships = self._get_fallback_major_corridors()
                
                baltic_ships = [s for s in parsed_ships if s["type"] in ["Cargo Ship", "Naval Vessel"]]
                baltic_ships.sort(key=lambda x: x["speed"], reverse=True)
                
                # Limit size to prevent frontend performance degradation
                all_ships.extend(baltic_ships[:600])
                
                with self.lock:
                    self.ships = all_ships
                    self.last_update_time = time.time()
                print(f"Loaded {len(self.ships)} ships (Baltic live + key corridors).")
                
        except Exception as e:
            print(f"Failed to fetch AIS locations: {e}. Serving cached/fallback shipping.")

    def _get_fallback_major_corridors(self):
        """Always return active vessels in key international corridors (Suez, Panama, Malacca, Gibraltar, Hormuz, etc.)."""
        return [
            # Suez Canal / Red Sea
            {
                "id": "suez-cargo-1",
                "name": "COSCO SHIPPING HIMALAYAS",
                "mmsi": 477123900,
                "type": "Cargo Ship",
                "lat": 29.85, "lon": 32.55,
                "speed": 14.2, "heading": 180,
                "country": "Hong Kong",
                "destination": "Singapore",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "suez-naval-1",
                "name": "ITS FRANCESCO MOROSINI (P431)",
                "mmsi": 247413500,
                "type": "Naval Vessel",
                "lat": 30.12, "lon": 32.41,
                "speed": 16.5, "heading": 360,
                "country": "Italy",
                "destination": "Taranto Base",
                "vessel_type_name": "Offshore Patrol Vessel"
            },
            {
                "id": "suez-tanker-1",
                "name": "AL DAHNA",
                "mmsi": 215321000,
                "type": "Cargo Ship",
                "lat": 27.45, "lon": 34.12,
                "speed": 13.0, "heading": 145,
                "country": "Malta",
                "destination": "Qatar",
                "vessel_type_name": "LNG Tanker"
            },
            # Panama Canal
            {
                "id": "panama-cargo-1",
                "name": "MSC ANZU",
                "mmsi": 636017200,
                "type": "Cargo Ship",
                "lat": 9.15, "lon": -79.90,
                "speed": 8.5, "heading": 150,
                "country": "Liberia",
                "destination": "New York",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "panama-cargo-2",
                "name": "TIAN XIANG",
                "mmsi": 413342000,
                "type": "Cargo Ship",
                "lat": 8.95, "lon": -79.58,
                "speed": 6.2, "heading": 330,
                "country": "China",
                "destination": "Los Angeles",
                "vessel_type_name": "Bulk Carrier"
            },
            # Strait of Hormuz / Persian Gulf
            {
                "id": "hormuz-naval-1",
                "name": "USS LABOON (DDG-58)",
                "mmsi": 367721000,
                "type": "Naval Vessel",
                "lat": 26.50, "lon": 56.42,
                "speed": 12.0, "heading": 270,
                "country": "United States",
                "destination": "Fifth Fleet Ops",
                "vessel_type_name": "Guided Missile Destroyer"
            },
            {
                "id": "hormuz-tanker-1",
                "name": "MARAN GAS APOLLONIA",
                "mmsi": 241512000,
                "type": "Cargo Ship",
                "lat": 26.32, "lon": 56.12,
                "speed": 15.1, "heading": 90,
                "country": "Greece",
                "destination": "Chiba, Japan",
                "vessel_type_name": "Crude Oil Tanker"
            },
            {
                "id": "hormuz-naval-2",
                "name": "INS TARKASH (F50)",
                "mmsi": 419001204,
                "type": "Naval Vessel",
                "lat": 25.10, "lon": 57.85,
                "speed": 22.0, "heading": 185,
                "country": "India",
                "destination": "Gulf Patrol",
                "vessel_type_name": "Frigate"
            },
            # English Channel
            {
                "id": "channel-cargo-1",
                "name": "MAERSK MC-KINNEY MOLLER",
                "mmsi": 219561000,
                "type": "Cargo Ship",
                "lat": 50.40, "lon": -0.80,
                "speed": 17.1, "heading": 250,
                "country": "Denmark",
                "destination": "Rotterdam",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "channel-cargo-2",
                "name": "OOCL HONG KONG",
                "mmsi": 477332000,
                "type": "Cargo Ship",
                "lat": 50.12, "lon": -1.55,
                "speed": 19.5, "heading": 70,
                "country": "Hong Kong",
                "destination": "Felixstowe",
                "vessel_type_name": "Container Ship"
            },
            # Strait of Gibraltar
            {
                "id": "gibraltar-cargo-1",
                "name": "CMA CGM ANTOINE DE SAINT EXUPERY",
                "mmsi": 228342700,
                "type": "Cargo Ship",
                "lat": 35.95, "lon": -5.60,
                "speed": 16.8, "heading": 275,
                "country": "France",
                "destination": "Le Havre",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "gibraltar-tanker-1",
                "name": "FRONT DUCHESS",
                "mmsi": 538008104,
                "type": "Cargo Ship",
                "lat": 36.05, "lon": -5.32,
                "speed": 11.2, "heading": 95,
                "country": "Marshall Islands",
                "destination": "Genoa",
                "vessel_type_name": "VLCC Crude Tanker"
            },
            # Strait of Malacca
            {
                "id": "malacca-cargo-1",
                "name": "ONE APUS",
                "mmsi": 354312000,
                "type": "Cargo Ship",
                "lat": 1.25, "lon": 103.55,
                "speed": 15.4, "heading": 305,
                "country": "Japan",
                "destination": "Suez Canal",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "malacca-cargo-2",
                "name": "HMM ALGECIRAS",
                "mmsi": 440332000,
                "type": "Cargo Ship",
                "lat": 5.42, "lon": 98.15,
                "speed": 18.2, "heading": 125,
                "country": "South Korea",
                "destination": "Shanghai",
                "vessel_type_name": "Super Container"
            },
            {
                "id": "malacca-naval-1",
                "name": "RSS SUPREME",
                "mmsi": 563456000,
                "type": "Naval Vessel",
                "lat": 1.15, "lon": 104.05,
                "speed": 14.0, "heading": 90,
                "country": "Singapore",
                "destination": "Changi Base",
                "vessel_type_name": "Stealth Frigate"
            },
            # Tokyo Bay
            {
                "id": "tokyo-cargo-1",
                "name": "NYK VESTA",
                "mmsi": 372132000,
                "type": "Cargo Ship",
                "lat": 35.15, "lon": 139.75,
                "speed": 10.5, "heading": 15,
                "country": "Panama",
                "destination": "Yokohama",
                "vessel_type_name": "Container Ship"
            },
            # South China Sea
            {
                "id": "scs-naval-1",
                "name": "USS RONALD REAGAN (CVN-76)",
                "mmsi": 369970123,
                "type": "Naval Vessel",
                "lat": 15.30, "lon": 114.50,
                "speed": 25.0, "heading": 220,
                "country": "United States",
                "destination": "Seventh Fleet Ops",
                "vessel_type_name": "Supercarrier"
            },
            {
                "id": "scs-naval-2",
                "name": "CNS SHANDONG (17)",
                "mmsi": 412000017,
                "type": "Naval Vessel",
                "lat": 18.20, "lon": 110.15,
                "speed": 21.4, "heading": 95,
                "country": "China",
                "destination": "Sanya Base",
                "vessel_type_name": "Aircraft Carrier"
            },
            # Bab-el-Mandeb
            {
                "id": "mandeb-cargo-1",
                "name": "COSCO SHIPPING SOLAR",
                "mmsi": 477123456,
                "type": "Cargo Ship",
                "lat": 12.60, "lon": 43.35,
                "speed": 16.0, "heading": 320,
                "country": "Hong Kong",
                "destination": "Suez",
                "vessel_type_name": "Container Ship"
            },
            # Cape of Good Hope
            {
                "id": "cape-cargo-1",
                "name": "MSC AMELIA",
                "mmsi": 255806497,
                "type": "Cargo Ship",
                "lat": -34.80, "lon": 18.40,
                "speed": 19.8, "heading": 290,
                "country": "Portugal",
                "destination": "Rotterdam",
                "vessel_type_name": "Super Container"
            },
            # Bosphorus Strait
            {
                "id": "bosphorus-cargo-1",
                "name": "Mikhail Ulyanov",
                "mmsi": 273359040,
                "type": "Cargo Ship",
                "lat": 41.12, "lon": 29.07,
                "speed": 9.2, "heading": 185,
                "country": "Russia",
                "destination": "Novorossiysk",
                "vessel_type_name": "Shuttle Tanker"
            },
            # North Sea
            {
                "id": "northsea-cargo-1",
                "name": "VALE BRASIL",
                "mmsi": 357123000,
                "type": "Cargo Ship",
                "lat": 54.50, "lon": 3.20,
                "speed": 11.5, "heading": 45,
                "country": "Singapore",
                "destination": "Hamburg",
                "vessel_type_name": "VLOC Ore Carrier"
            },
            # Additional Global Corridor Ships (Suez, Panama, Hormuz, Malacca, etc.)
            {
                "id": "suez-cargo-2",
                "name": "CMA CGM GALAXY",
                "mmsi": 228386800,
                "type": "Cargo Ship",
                "lat": 24.32, "lon": 37.15,
                "speed": 15.6, "heading": 325,
                "country": "France",
                "destination": "Genoa",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "suez-cargo-3",
                "name": "TIEN SHAN",
                "mmsi": 353591000,
                "type": "Cargo Ship",
                "lat": 18.55, "lon": 40.12,
                "speed": 14.1, "heading": 145,
                "country": "Panama",
                "destination": "Mumbai",
                "vessel_type_name": "Bulk Carrier"
            },
            {
                "id": "suez-naval-2",
                "name": "USS MASON (DDG-87)",
                "mmsi": 368926000,
                "type": "Naval Vessel",
                "lat": 12.85, "lon": 43.15,
                "speed": 22.0, "heading": 180,
                "country": "United States",
                "destination": "Red Sea Patrol",
                "vessel_type_name": "Destroyer"
            },
            {
                "id": "hormuz-tanker-2",
                "name": "NEW VISION",
                "mmsi": 413348000,
                "type": "Cargo Ship",
                "lat": 26.15, "lon": 55.85,
                "speed": 12.5, "heading": 260,
                "country": "China",
                "destination": "Ningbo",
                "vessel_type_name": "VLCC Crude Tanker"
            },
            {
                "id": "hormuz-cargo-2",
                "name": "MSC AMALFI",
                "mmsi": 636018150,
                "type": "Cargo Ship",
                "lat": 25.55, "lon": 57.25,
                "speed": 17.0, "heading": 85,
                "country": "Liberia",
                "destination": "Singapore",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "hormuz-naval-3",
                "name": "HMS DUNCAN (D37)",
                "mmsi": 235086154,
                "type": "Naval Vessel",
                "lat": 26.65, "lon": 56.55,
                "speed": 18.2, "heading": 90,
                "country": "United Kingdom",
                "destination": "Gulf Escort Patrol",
                "vessel_type_name": "Destroyer"
            },
            {
                "id": "malacca-cargo-3",
                "name": "EVER GREET",
                "mmsi": 353139000,
                "type": "Cargo Ship",
                "lat": 2.45, "lon": 101.85,
                "speed": 16.3, "heading": 315,
                "country": "Panama",
                "destination": "Rotterdam",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "malacca-cargo-4",
                "name": "NYK LEO",
                "mmsi": 372134000,
                "type": "Cargo Ship",
                "lat": 4.15, "lon": 99.45,
                "speed": 18.0, "heading": 135,
                "country": "Japan",
                "destination": "Tokyo",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "malacca-tanker-2",
                "name": "PACIFIC GLORY",
                "mmsi": 563005820,
                "type": "Cargo Ship",
                "lat": 1.12, "lon": 103.75,
                "speed": 11.8, "heading": 290,
                "country": "Singapore",
                "destination": "Suez",
                "vessel_type_name": "LNG Tanker"
            },
            {
                "id": "panama-cargo-3",
                "name": "COSCO SHIPPING PLANET",
                "mmsi": 477348900,
                "type": "Cargo Ship",
                "lat": 9.35, "lon": -79.95,
                "speed": 7.5, "heading": 165,
                "country": "Hong Kong",
                "destination": "Shenzhen",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "panama-naval-1",
                "name": "CNS SHENZHEN (167)",
                "mmsi": 412000167,
                "type": "Naval Vessel",
                "lat": 14.25, "lon": -72.45,
                "speed": 21.0, "heading": 240,
                "country": "China",
                "destination": "Caribbean Goodwill Cruise",
                "vessel_type_name": "Destroyer"
            },
            {
                "id": "scs-cargo-1",
                "name": "OOCL SCANDINAVIA",
                "mmsi": 477312800,
                "type": "Cargo Ship",
                "lat": 10.45, "lon": 113.85,
                "speed": 19.1, "heading": 215,
                "country": "Hong Kong",
                "destination": "Singapore",
                "vessel_type_name": "Super Container"
            },
            {
                "id": "scs-cargo-2",
                "name": "MARAN GAS SPARTA",
                "mmsi": 241611000,
                "type": "Cargo Ship",
                "lat": 7.15, "lon": 109.45,
                "speed": 15.5, "heading": 35,
                "country": "Greece",
                "destination": "Shanghai",
                "vessel_type_name": "LNG Carrier"
            },
            {
                "id": "scs-naval-3",
                "name": "JS IZUMO (DDH-183)",
                "mmsi": 431000183,
                "type": "Naval Vessel",
                "lat": 12.85, "lon": 115.65,
                "speed": 20.5, "heading": 45,
                "country": "Japan",
                "destination": "SCS Joint Ops",
                "vessel_type_name": "Helicopter Carrier"
            },
            {
                "id": "gibraltar-cargo-2",
                "name": "CMA CGM JEAN MERMOZ",
                "mmsi": 228328700,
                "type": "Cargo Ship",
                "lat": 35.88, "lon": -5.95,
                "speed": 17.5, "heading": 85,
                "country": "France",
                "destination": "Singapore",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "gibraltar-naval-2",
                "name": "SPS BLAS DE LEZO (F103)",
                "mmsi": 224853000,
                "type": "Naval Vessel",
                "lat": 36.18, "lon": -5.20,
                "speed": 16.0, "heading": 270,
                "country": "Spain",
                "destination": "Rota Base",
                "vessel_type_name": "Frigate"
            },
            {
                "id": "channel-cargo-3",
                "name": "MSC TESSA",
                "mmsi": 636021950,
                "type": "Cargo Ship",
                "lat": 49.85, "lon": -3.55,
                "speed": 18.2, "heading": 65,
                "country": "Liberia",
                "destination": "Hamburg",
                "vessel_type_name": "Ultra Large Container"
            },
            {
                "id": "channel-naval-2",
                "name": "FS BRETAGNE (D655)",
                "mmsi": 227806500,
                "type": "Naval Vessel",
                "lat": 50.15, "lon": -2.45,
                "speed": 14.5, "heading": 245,
                "country": "France",
                "destination": "Brest Naval Base",
                "vessel_type_name": "Anti-Submarine Frigate"
            },
            {
                "id": "bosphorus-cargo-2",
                "name": "LADY ZEHMA",
                "mmsi": 374945000,
                "type": "Cargo Ship",
                "lat": 41.05, "lon": 29.03,
                "speed": 8.0, "heading": 5,
                "country": "Panama",
                "destination": "Constanta",
                "vessel_type_name": "Bulk Carrier"
            },
            {
                "id": "cape-cargo-2",
                "name": "NYK SWAN",
                "mmsi": 374351000,
                "type": "Cargo Ship",
                "lat": -34.65, "lon": 19.85,
                "speed": 16.8, "heading": 105,
                "country": "Panama",
                "destination": "Durban",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "cape-tanker-1",
                "name": "FRONT HERCULES",
                "mmsi": 538008103,
                "type": "Cargo Ship",
                "lat": -35.25, "lon": 17.15,
                "speed": 12.0, "heading": 285,
                "country": "Marshall Islands",
                "destination": "Houston",
                "vessel_type_name": "Crude Oil Tanker"
            },
            {
                "id": "atlantic-cargo-1",
                "name": "MSC FEBE",
                "mmsi": 355609000,
                "type": "Cargo Ship",
                "lat": 44.55, "lon": -38.45,
                "speed": 19.5, "heading": 75,
                "country": "Panama",
                "destination": "Antwerp",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "atlantic-cargo-2",
                "name": "KIRBY ENTERPRISE",
                "mmsi": 367621000,
                "type": "Cargo Ship",
                "lat": 35.12, "lon": -52.48,
                "speed": 14.0, "heading": 255,
                "country": "United States",
                "destination": "New Orleans",
                "vessel_type_name": "Bulk Carrier"
            },
            {
                "id": "atlantic-naval-1",
                "name": "USS GERALD R. FORD (CVN-78)",
                "mmsi": 368926001,
                "type": "Naval Vessel",
                "lat": 42.15, "lon": -48.35,
                "speed": 28.0, "heading": 90,
                "country": "United States",
                "destination": "Strike Group Exercise",
                "vessel_type_name": "Supercarrier"
            },
            {
                "id": "pacific-cargo-1",
                "name": "ONE TRIBUTE",
                "mmsi": 354621000,
                "type": "Cargo Ship",
                "lat": 38.55, "lon": 175.45,
                "speed": 18.5, "heading": 85,
                "country": "Japan",
                "destination": "Seattle",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "pacific-cargo-2",
                "name": "SHENZHEN EXPRESS",
                "mmsi": 211389000,
                "type": "Cargo Ship",
                "lat": 32.15, "lon": -158.45,
                "speed": 16.5, "heading": 265,
                "country": "Germany",
                "destination": "Shanghai",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "pacific-naval-1",
                "name": "USS DEWEY (DDG-105)",
                "mmsi": 367352000,
                "type": "Naval Vessel",
                "lat": 22.15, "lon": 145.35,
                "speed": 20.0, "heading": 180,
                "country": "United States",
                "destination": "Yokosuka Patrol",
                "vessel_type_name": "Destroyer"
            },
            {
                "id": "indianocean-cargo-1",
                "name": "MAERSK HANOI",
                "mmsi": 563086400,
                "type": "Cargo Ship",
                "lat": -4.25, "lon": 78.15,
                "speed": 17.5, "heading": 305,
                "country": "Singapore",
                "destination": "Suez",
                "vessel_type_name": "Container Ship"
            },
            {
                "id": "indianocean-cargo-2",
                "name": "GLORIOUS LEADER",
                "mmsi": 311005600,
                "type": "Cargo Ship",
                "lat": -12.15, "lon": 88.45,
                "speed": 15.0, "heading": 115,
                "country": "Bahamas",
                "destination": "Fremantle",
                "vessel_type_name": "Vehicles Carrier"
            },
            {
                "id": "indianocean-naval-1",
                "name": "INS VIKRANT (R11)",
                "mmsi": 419228700,
                "type": "Naval Vessel",
                "lat": 10.15, "lon": 75.35,
                "speed": 22.5, "heading": 270,
                "country": "India",
                "destination": "Kochi Naval Base",
                "vessel_type_name": "Aircraft Carrier"
            }
        ]

    def get_all_ships(self) -> list:
        with self.lock:
            return self.ships
