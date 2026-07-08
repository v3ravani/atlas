import os
import json
import urllib.request
import threading
import time
import math
import random
from datetime import datetime, timezone

OPENSKY_URL = "https://opensky-network.org/api/states/all"

class AircraftService:
    def __init__(self):
        self.aircraft = {}  # icao24 (str) -> dict of aircraft data
        self.routes_history = {}  # icao24 (str) -> list of [lon, lat, alt_meters]
        self.lock = threading.Lock()
        self.last_update_time = 0
        
        # Load airports database to retrieve coordinates for origin/destination
        self.airports = {}
        try:
            data_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
            airports_path = os.path.join(data_dir, "airports.json")
            if os.path.exists(airports_path):
                with open(airports_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    for ap in data:
                        elevation_meters = round(ap.get("elevation", 0) * 0.3048) if ap.get("elevation") else 0
                        coords = [ap["lon"], ap["lat"], elevation_meters]
                        if ap.get("iata"):
                            self.airports[ap["iata"].upper()] = coords
                        if ap.get("icao"):
                            self.airports[ap["icao"].upper()] = coords
        except Exception as e:
            print(f"Error loading airports in AircraftService: {e}")

        # Initialize fallbacks (simulated flights dataset)
        self._initialize_fallbacks()
        
        # Start background threads
        threading.Thread(target=self._poll_loop, daemon=True).start()
        threading.Thread(target=self._simulation_loop, daemon=True).start()

    def _extract_iata(self, airport_str: str) -> str:
        if "(" in airport_str and ")" in airport_str:
            return airport_str.split("(")[-1].split(")")[0].strip().upper()
        return ""

    def _calculate_bearing(self, lat1, lon1, lat2, lon2):
        d_lon = math.radians(lon2 - lon1)
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        
        y = math.sin(d_lon) * math.cos(lat2_rad)
        x = math.cos(lat1_rad) * math.sin(lat2_rad) - math.sin(lat1_rad) * math.cos(lat2_rad) * math.cos(d_lon)
        
        bearing = math.atan2(y, x)
        return (math.degrees(bearing) + 360) % 360

    def _initialize_fallbacks(self):
        """Generates 350 high-density simulated global flights flying between major hubs."""
        hubs = [
            ("LHR", 51.47, -0.45, "United Kingdom"),
            ("JFK", 40.64, -73.78, "United States"),
            ("LAX", 34.05, -118.4, "United States"),
            ("SIN", 1.36, 103.99, "Singapore"),
            ("HND", 35.54, 139.78, "Japan"),
            ("SYD", -33.94, 151.17, "Australia"),
            ("BOM", 19.09, 72.86, "India"),
            ("FRA", 50.03, 8.57, "Germany"),
            ("DXB", 25.25, 55.36, "United Arab Emirates"),
            ("CDG", 49.0, 2.55, "France"),
            ("AMS", 52.3, 4.76, "Netherlands"),
            ("ORD", 41.97, -87.9, "United States"),
            ("DFW", 32.89, -97.03, "United States"),
            ("ATL", 33.64, -84.42, "United States"),
            ("PEK", 40.07, 116.59, "China"),
            ("DEL", 28.56, 77.1, "India"),
            ("IST", 41.27, 28.73, "Turkey"),
            ("CPT", -33.97, 18.6, "South Africa"),
            ("GRU", -23.43, -46.47, "Brazil"),
            ("SEA", 47.45, -122.3, "United States")
        ]
        
        airlines = [
            ("BAW", "British Airways"),
            ("UAL", "United Airlines"),
            ("SIA", "Singapore Airlines"),
            ("DLH", "Lufthansa"),
            ("QFA", "Qantas"),
            ("AAL", "American Airlines"),
            ("DAL", "Delta Air Lines"),
            ("AFR", "Air France"),
            ("KLM", "KLM Royal Dutch Airlines"),
            ("UAE", "Emirates"),
            ("THY", "Turkish Airlines"),
            ("ANA", "All Nippon Airways"),
            ("AIC", "Air India"),
            ("CCA", "Air China"),
            ("JAL", "Japan Airlines"),
            ("ACA", "Air Canada"),
            ("ETD", "Etihad Airways"),
            ("SWR", "Swiss International Air Lines"),
            ("VIR", "Virgin Atlantic"),
            ("ASA", "Alaska Airlines")
        ]
        
        aircraft_types = [
            "Boeing 777-300ER", "Boeing 787-9 Dreamliner", "Airbus A380-841",
            "Boeing 747-8I", "Airbus A350-900", "Boeing 737-800", "Airbus A320neo"
        ]
        
        with self.lock:
            self.aircraft = {}
            for i in range(350):
                # Choose 2 different random hubs
                origin_hub = random.choice(hubs)
                dest_hub = random.choice(hubs)
                while dest_hub[0] == origin_hub[0]:
                    dest_hub = random.choice(hubs)
                
                # Settle on type (Commercial, Private, Military)
                rand_val = random.random()
                if rand_val < 0.15: # 15% Military
                    callsign = f"MIL{random.randint(100, 999)}"
                    airline = "Military Air Force"
                    aircraft_type = random.choice(["F-18 Hornet", "F-35 Lightning II", "C-17 Globemaster III", "C-130 Hercules"])
                    country = random.choice(["United States", "United Kingdom", "France", "Germany", "India"])
                    speed = random.randint(850, 1100)
                    alt = random.randint(9000, 13000)
                elif rand_val < 0.30: # 15% Private/General
                    callsign = f"N{random.randint(100, 999)}P"
                    airline = "Private Owner"
                    aircraft_type = random.choice(["Cessna 172", "Beechcraft Bonanza", "Cirrus SR22"])
                    country = random.choice(["United States", "Canada", "Australia", "United Kingdom"])
                    speed = random.randint(180, 280)
                    alt = random.randint(1500, 4500)
                else: # 70% Commercial
                    airline_prefix, airline_name = random.choice(airlines)
                    callsign = f"{airline_prefix}{random.randint(100, 9999)}"
                    airline = airline_name
                    aircraft_type = random.choice(aircraft_types)
                    country = origin_hub[3]
                    speed = random.randint(800, 920)
                    alt = random.randint(9500, 12000)
                
                # Interpolate a starting position along the route
                frac = random.random()
                start_lat = origin_hub[1] + (dest_hub[1] - origin_hub[1]) * frac
                start_lon = origin_hub[2] + (dest_hub[2] - origin_hub[2]) * frac
                
                icao24 = f"sim{i:04x}"
                heading = self._calculate_bearing(start_lat, start_lon, dest_hub[1], dest_hub[2])
                
                flight = {
                    "id": icao24,
                    "callsign": callsign,
                    "airline": airline,
                    "aircraft_type": aircraft_type,
                    "registration": f"N-{callsign[:4].upper()}",
                    "icao24": icao24,
                    "origin": f"{origin_hub[0]}",
                    "destination": f"{dest_hub[0]}",
                    "lat": start_lat,
                    "lon": start_lon,
                    "alt": alt,
                    "speed": speed,
                    "heading": round(heading),
                    "vertical_rate": 0.0,
                    "country": country,
                    "last_update": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                    # Keep track of target coordinates for simulation
                    "target_lat": dest_hub[1],
                    "target_lon": dest_hub[2],
                }
                
                self.aircraft[icao24] = flight
                self.routes_history[icao24] = [
                    [start_lon - 1.5 * math.sin(math.radians(heading)), start_lat - 1.5 * math.cos(math.radians(heading)), alt],
                    [start_lon, start_lat, alt]
                ]

    def _simulation_loop(self):
        """Dynamic physics-based updates to flight coordinates every second."""
        hubs = [
            ("LHR", 51.47, -0.45, "United Kingdom"),
            ("JFK", 40.64, -73.78, "United States"),
            ("LAX", 34.05, -118.4, "United States"),
            ("SIN", 1.36, 103.99, "Singapore"),
            ("HND", 35.54, 139.78, "Japan"),
            ("SYD", -33.94, 151.17, "Australia"),
            ("BOM", 19.09, 72.86, "India"),
            ("FRA", 50.03, 8.57, "Germany"),
            ("DXB", 25.25, 55.36, "United Arab Emirates"),
            ("CDG", 49.0, 2.55, "France"),
            ("AMS", 52.3, 4.76, "Netherlands"),
            ("ORD", 41.97, -87.9, "United States"),
            ("DFW", 32.89, -97.03, "United States"),
            ("ATL", 33.64, -84.42, "United States"),
            ("PEK", 40.07, 116.59, "China"),
            ("DEL", 28.56, 77.1, "India"),
            ("IST", 41.27, 28.73, "Turkey"),
            ("GRU", -23.43, -46.47, "Brazil"),
            ("SEA", 47.45, -122.3, "United States")
        ]
        
        last_time = time.time()
        while True:
            time.sleep(1.0)
            now = time.time()
            dt = now - last_time
            last_time = now
            
            with self.lock:
                for icao24, a in list(self.aircraft.items()):
                    try:
                        lat = a["lat"]
                        lon = a["lon"]
                        speed = a["speed"] # km/h
                        heading = a["heading"] # degrees
                        
                        # Distance traveled in dt seconds = (speed / 3600.0) * dt km.
                        distance_km = (speed / 3600.0) * dt
                        
                        # 1 degree of latitude is ~111 km.
                        d_lat = (distance_km / 111.0) * math.cos(math.radians(heading))
                        # Longitude scale shrinks with latitude
                        cos_lat = math.cos(math.radians(lat))
                        if cos_lat < 0.05: # Prevent division by zero near poles
                            cos_lat = 0.05
                        d_lon = (distance_km / (111.0 * cos_lat)) * math.sin(math.radians(heading))
                        
                        a["lat"] = max(-85.0, min(85.0, lat + d_lat))
                        
                        new_lon = lon + d_lon
                        if new_lon > 180.0:
                            new_lon -= 360.0
                        elif new_lon < -180.0:
                            new_lon += 360.0
                        a["lon"] = new_lon
                        
                        # Check distance to target coordinates
                        target_lat = a.get("target_lat")
                        target_lon = a.get("target_lon")
                        
                        if target_lat is not None and target_lon is not None:
                            dist_to_target = math.sqrt((new_lon - target_lon)**2 + (a["lat"] - target_lat)**2)
                            if dist_to_target < 0.8: # Close enough to hub (approx 90km)
                                # Redirect to a new hub!
                                new_dest = random.choice(hubs)
                                while new_dest[0] == a.get("destination"):
                                    new_dest = random.choice(hubs)
                                a["origin"] = a["destination"]
                                a["destination"] = new_dest[0]
                                a["target_lat"] = new_dest[1]
                                a["target_lon"] = new_dest[2]
                                heading = self._calculate_bearing(a["lat"], a["lon"], new_dest[1], new_dest[2])
                                a["heading"] = round(heading)
                            else:
                                # Smoothly adjust bearing towards target
                                target_heading = self._calculate_bearing(a["lat"], a["lon"], target_lat, target_lon)
                                diff = (target_heading - heading + 180) % 360 - 180
                                a["heading"] = (heading + diff * 0.05) % 360 # Adjust heading by 5% each second
                        else:
                            # Random wander if no target
                            a["heading"] = (heading + random.randint(-1, 1)) % 360
                        
                        # Update routes history
                        history = self.routes_history.get(icao24, [])
                        if not history:
                            history = [[new_lon, a["lat"], a["alt"]]]
                        else:
                            last_pt = history[-1]
                            if math.sqrt((new_lon - last_pt[0])**2 + (a["lat"] - last_pt[1])**2) > 0.05:
                                history.append([new_lon, a["lat"], a["alt"]])
                                if len(history) > 25:
                                    history.pop(0)
                        self.routes_history[icao24] = history
                        
                        a["last_update"] = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
                    except Exception as e:
                        pass

    def _poll_loop(self):
        """Background thread loop to query OpenSky Network API."""
        time.sleep(2)
        while True:
            try:
                self._fetch_opensky_data()
                time.sleep(20)
            except Exception as e:
                print(f"Error in OpenSky polling loop: {e}")
                time.sleep(20)

    def _fetch_opensky_data(self):
        """Performs HTTP request to OpenSky and merges/updates cache."""
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        req = urllib.request.Request(OPENSKY_URL, headers=headers)
        
        try:
            with urllib.request.urlopen(req, timeout=15) as response:
                data = json.loads(response.read().decode("utf-8"))
                states = data.get("states", [])
                if not states:
                    return
                
                updated_aircraft = {}
                for s in states:
                    icao24 = s[0].strip() if s[0] else None
                    callsign = s[1].strip() if s[1] else None
                    country = s[2].strip() if s[2] else "Unknown"
                    lon = s[5]
                    lat = s[6]
                    alt_meters = s[7] or s[13]
                    on_ground = s[8]
                    velocity = s[9]
                    heading = s[10]
                    vertical_rate = s[11] or 0.0
                    
                    if not icao24 or not callsign or lon is None or lat is None or on_ground:
                        continue
                    
                    airline = self._guess_airline(callsign)
                    aircraft_type = "Commercial Transport"
                    registration = f"N-{icao24[:4].upper()}"
                    
                    speed_kmh = round(velocity * 3.6) if velocity else 0
                    alt_meters = round(alt_meters) if alt_meters else 0
                    heading = round(heading) if heading else 0
                    
                    origin, destination = self._guess_route(callsign)
                    
                    flight_data = {
                        "id": icao24,
                        "callsign": callsign,
                        "airline": airline,
                        "aircraft_type": aircraft_type,
                        "registration": registration,
                        "icao24": icao24,
                        "origin": origin,
                        "destination": destination,
                        "lat": lat,
                        "lon": lon,
                        "alt": alt_meters,
                        "speed": speed_kmh,
                        "heading": heading,
                        "vertical_rate": vertical_rate,
                        "country": country,
                        "last_update": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
                    }
                    
                    updated_aircraft[icao24] = flight_data
                
                if updated_aircraft:
                    with self.lock:
                        # If OpenSky succeeds and returns a substantial list, merge them!
                        # We merge to ensure we don't dump our moving simulated flights.
                        for icao, flight in updated_aircraft.items():
                            self.aircraft[icao] = flight
                    print(f"Successfully merged {len(updated_aircraft)} live aircraft from OpenSky.")
                        
        except Exception as e:
            print(f"Failed to fetch live aircraft states: {e}. Keeping cached/fallback data.")

    def _guess_airline(self, callsign: str) -> str:
        prefix = callsign[:3].upper()
        airlines = {
            "BAW": "British Airways",
            "UAL": "United Airlines",
            "SIA": "Singapore Airlines",
            "DLH": "Lufthansa",
            "QFA": "Qantas",
            "AAL": "American Airlines",
            "DAL": "Delta Air Lines",
            "AFR": "Air France",
            "KLM": "KLM Royal Dutch Airlines",
            "UAE": "Emirates",
            "ANA": "All Nippon Airways",
            "AIC": "Air India",
            "CCA": "Air China",
            "JAL": "Japan Airlines",
            "ACA": "Air Canada",
            "ETD": "Etihad Airways",
            "SWR": "Swiss International Air Lines",
            "THY": "Turkish Airlines",
            "VIR": "Virgin Atlantic",
            "ASA": "Alaska Airlines"
        }
        return airlines.get(prefix, f"International Carrier ({prefix})")

    def _guess_route(self, callsign: str) -> tuple:
        prefix = callsign[:3].upper()
        routes = {
            "BAW": ("London Heathrow (LHR)", "New York (JFK)"),
            "UAL": ("Chicago O'Hare (ORD)", "Tokyo Haneda (HND)"),
            "SIA": ("Singapore Changi (SIN)", "London Heathrow (LHR)"),
            "DLH": ("Frankfurt (FRA)", "Los Angeles (LAX)"),
            "QFA": ("Sydney (SYD)", "Dallas/Fort Worth (DFW)"),
            "AAL": ("Dallas/Fort Worth (DFW)", "London Heathrow (LHR)"),
            "DAL": ("Atlanta (ATL)", "Paris Charles de Gaulle (CDG)"),
            "AFR": ("Paris Charles de Gaulle (CDG)", "New York (JFK)"),
            "KLM": ("Amsterdam Schiphol (AMS)", "Singapore Changi (SIN)"),
            "UAE": ("Dubai International (DXB)", "London Heathrow (LHR)"),
            "THY": ("Istanbul (IST)", "London Heathrow (LHR)"),
            "ANA": ("Tokyo Haneda (HND)", "San Francisco (SFO)")
        }
        return routes.get(prefix, ("International Airport", "Destination Airport"))

    def get_all_aircraft(self) -> list:
        with self.lock:
            return list(self.aircraft.values())

    def get_aircraft_detail(self, icao24: str) -> dict:
        with self.lock:
            return self.aircraft.get(icao24)

    def get_aircraft_route(self, icao24: str) -> list:
        with self.lock:
            return self.routes_history.get(icao24, [])
