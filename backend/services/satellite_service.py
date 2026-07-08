import os
import csv
import math
import urllib.request
import threading
import time
from datetime import datetime, timedelta, timezone
from skyfield.api import load, wgs84, EarthSatellite
from backend.utils.helpers import calculate_coverage_radius, segment_orbit_points

# CelesTrak URLs
TLE_URL = "https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=tle"
SATCAT_URL = "https://celestrak.org/pub/satcat.csv"

# Local directories
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "satellites")
TLE_CACHE_PATH = os.path.join(DATA_DIR, "active.tle")
SATCAT_CACHE_PATH = os.path.join(DATA_DIR, "satcat.csv")

# Create directories if they don't exist
os.makedirs(DATA_DIR, exist_ok=True)

class SatelliteService:
    def __init__(self):
        # Initialize Skyfield timescale offline
        self.ts = load.timescale(builtin=True)
        self.satellites = {} # norad_id (str) -> EarthSatellite info
        self.sat_metadata = {} # norad_id (str) -> dict of metadata (country, launch_year)
        self.cached_positions = [] # cached current positions for fast API response
        self.last_update_time = 0
        self.lock = threading.Lock()
        
        # Load fallbacks first so we are functional immediately
        self._load_fallbacks()
        
        # Trigger background download/refresh
        threading.Thread(target=self._initialize_data, daemon=True).start()

    def _load_fallbacks(self):
        """Loads bundled fallback data to ensure the server starts immediately."""
        self._write_bundled_fallbacks()
        self._parse_satcat(SATCAT_CACHE_PATH)
        self._parse_tles(TLE_CACHE_PATH)
        self._update_cached_positions()

    def _write_bundled_fallbacks(self):
        """Writes basic fallback active.tle and satcat.csv if they don't exist."""
        FALLBACK_TLE_SRC = os.path.join(DATA_DIR, "fallback_active.tle")
        FALLBACK_CSV_SRC = os.path.join(DATA_DIR, "fallback_satcat.csv")

        # Copy TLE fallback if source exists, else write minimal inline
        if not os.path.exists(TLE_CACHE_PATH) or os.path.getsize(TLE_CACHE_PATH) == 0:
            if os.path.exists(FALLBACK_TLE_SRC):
                import shutil
                shutil.copy(FALLBACK_TLE_SRC, TLE_CACHE_PATH)
                print(f"Copied fallback TLE from {FALLBACK_TLE_SRC}")
            else:
                fallback_tle = (
                    "ISS (ZARYA)\n"
                    "1 25544U 98067A   26186.25416667  .00015000  00000-0  25000-3 0  9993\n"
                    "2 25544  51.6400 120.5000 0005000 310.2000  50.1000 15.50000000500009\n"
                    "HST\n"
                    "1 20580U 90037B   26186.25416667  .00001000  00000-0  10000-3 0  9995\n"
                    "2 20580  28.4700 210.1200 0003000  90.5000 270.2000 15.00000000999998\n"
                    "NOAA 19\n"
                    "1 33591U 09005A   26186.25416667  .00000150  00000-0  80000-4 0  9997\n"
                    "2 33591  99.1000  45.3000 0012000 120.4000 240.2000 14.10000000850007\n"
                    "GPS BIIRM-2 (PRN 31)\n"
                    "1 29601U 06052A   26186.25416667  .00000010  00000-0  00000-0 0  9999\n"
                    "2 29601  55.2000 180.1000 0192000 140.2000 220.5000  2.00518000120008\n"
                )
                with open(TLE_CACHE_PATH, "w") as f:
                    f.write(fallback_tle)
        
        # Copy SATCAT fallback if source exists, else write minimal inline
        if not os.path.exists(SATCAT_CACHE_PATH) or os.path.getsize(SATCAT_CACHE_PATH) == 0:
            if os.path.exists(FALLBACK_CSV_SRC):
                import shutil
                shutil.copy(FALLBACK_CSV_SRC, SATCAT_CACHE_PATH)
                print(f"Copied fallback SATCAT from {FALLBACK_CSV_SRC}")
            else:
                fallback_csv = (
                    "OBJECT_NAME,OBJECT_ID,NORAD_CAT_ID,OBJECT_TYPE,OPS_STATUS_CODE,OWNER,LAUNCH_DATE,LAUNCH_SITE,DECAY_DATE,PERIOD,INCLINATION,APOGEE,PERIGEE\n"
                    "ISS (ZARYA),1998-067A,25544,PAY,+,ISS,1998-11-20,TTMTR,,92.9,51.6,423,415\n"
                    "HST,1990-037B,20580,PAY,+,US,1990-04-24,ERAS,,96.5,28.5,540,537\n"
                    "NOAA 19,2009-005A,33591,PAY,+,US,2009-02-06,VAFB,,102.1,99.1,860,845\n"
                    "GPS BIIRM-2 (PRN 31),2006-052A,29601,PAY,+,US,2006-11-17,ERAS,,718.0,55.2,20180,20170\n"
                )
                with open(SATCAT_CACHE_PATH, "w") as f:
                    f.write(fallback_csv)

    def _initialize_data(self):
        """Background thread worker to download live data from CelesTrak and rebuild cache."""
        try:
            # Check if cache is older than 24 hours and is not just the minimal 4-sat fallback
            stale = True
            if os.path.exists(TLE_CACHE_PATH):
                mtime = os.path.getmtime(TLE_CACHE_PATH)
                size = os.path.getsize(TLE_CACHE_PATH)
                if time.time() - mtime < 86400 and size > 50000:
                    stale = False
            
            if stale:
                print("Cache is stale or missing. Downloading active TLE and SATCAT from CelesTrak...")
                
                # Set a user-agent to comply with modern web scraping guidelines and avoid blocked queries
                headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
                
                # Download SATCAT first
                try:
                    req = urllib.request.Request(SATCAT_URL, headers=headers)
                    with urllib.request.urlopen(req, timeout=30) as response:
                        with open(SATCAT_CACHE_PATH, "wb") as f:
                            f.write(response.read())
                    print("Downloaded SATCAT successfully.")
                except Exception as e:
                    print(f"Failed to download SATCAT: {e}. Using cached/fallback SATCAT.")

                # Download and merge TLEs from multiple CelesTrak groups
                groups = ["visual", "stations", "weather", "gps-ops", "glo-ops", "galileo", "science", "amateur", "geo"]
                satellites_merged = {}
                
                for group in groups:
                    try:
                        url = f"https://celestrak.org/NORAD/elements/gp.php?GROUP={group}&FORMAT=tle"
                        req = urllib.request.Request(url, headers=headers)
                        with urllib.request.urlopen(req, timeout=15) as response:
                            content = response.read().decode('utf-8')
                            lines = content.splitlines()
                            for i in range(0, len(lines) - 2, 3):
                                line0 = lines[i].strip()
                                line1 = lines[i+1].strip()
                                line2 = lines[i+2].strip()
                                if line1.startswith("1 ") and line2.startswith("2 "):
                                    norad_id = line1[2:7].strip()
                                    satellites_merged[norad_id] = (line0, line1, line2)
                        time.sleep(1.0) # Respectful delay
                    except Exception as e:
                        print(f"Failed to download CelesTrak group '{group}': {e}")
                
                if len(satellites_merged) >= 700:
                    with open(TLE_CACHE_PATH, "w", encoding="utf-8") as f:
                        for name, l1, l2 in satellites_merged.values():
                            f.write(f"{name}\n{l1}\n{l2}\n")
                    print(f"Successfully downloaded and merged {len(satellites_merged)} TLEs.")
                else:
                    print(f"Only fetched {len(satellites_merged)} TLEs. Keep using fallback/existing cache.")

            # Load the newly downloaded or existing cached files
            self._parse_satcat(SATCAT_CACHE_PATH)
            self._parse_tles(TLE_CACHE_PATH)
            
            # Start position update loops
            self._update_cached_positions()
            threading.Thread(target=self._position_updater_loop, daemon=True).start()
            
        except Exception as e:
            print(f"Error during satellite service data initialization: {e}")

    def _parse_satcat(self, path: str):
        """Parses SATCAT CSV to extract metadata like OWNER (country) and launch year."""
        metadata = {}
        try:
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    norad_id = row.get("NORAD_CAT_ID", "").strip()
                    if not norad_id:
                        continue
                    
                    owner = row.get("OWNER", "Unknown").strip()
                    launch_date = row.get("LAUNCH_DATE", "").strip()
                    
                    launch_year = None
                    if launch_date:
                        try:
                            launch_year = int(launch_date.split("-")[0])
                        except:
                            pass
                            
                    metadata[norad_id] = {
                        "country": owner,
                        "launch_year": launch_year
                    }
            
            with self.lock:
                self.sat_metadata.update(metadata)
            print(f"Parsed metadata for {len(metadata)} satellites from SATCAT.")
        except Exception as e:
            print(f"Error parsing SATCAT: {e}")

    def _parse_tles(self, path: str):
        """Parses TLE file into Skyfield EarthSatellite objects."""
        sats = {}
        try:
            with open(path, "r", encoding="utf-8") as f:
                lines = f.readlines()
            
            # Parse in chunks of 3 lines
            count = 0
            for i in range(0, len(lines) - 2, 3):
                line0 = lines[i].strip()
                line1 = lines[i+1].strip()
                line2 = lines[i+2].strip()
                
                # Basic check for TLE lines validity
                if not (line1.startswith("1 ") and line2.startswith("2 ")):
                    # Adjust index if there's alignment skew
                    continue
                
                norad_id = line1[2:7].strip()
                intldev = line1[9:17].strip()
                
                # Derive launch year from international designator if not in SATCAT
                launch_year = None
                if intldev:
                    try:
                        yr_digits = int(intldev[0:2])
                        launch_year = 1900 + yr_digits if yr_digits >= 57 else 2000 + yr_digits
                    except:
                        pass

                # Get metadata
                metadata = self.sat_metadata.get(norad_id, {})
                country = metadata.get("country", "Unknown")
                meta_launch_year = metadata.get("launch_year")
                if meta_launch_year is not None:
                    launch_year = meta_launch_year
                
                try:
                    sat_obj = EarthSatellite(line1, line2, line0, self.ts)
                    sats[norad_id] = {
                        "id": norad_id,
                        "name": line0,
                        "line1": line1,
                        "line2": line2,
                        "country": country,
                        "launch_year": launch_year,
                        "sat_obj": sat_obj
                    }
                    count += 1
                except Exception as ex:
                    # Ignore invalid SGP4 parameters
                    pass
            
            with self.lock:
                self.satellites = sats
            print(f"Parsed {count} active satellites.")
        except Exception as e:
            print(f"Error parsing TLEs: {e}")

    def _update_cached_positions(self):
        """Calculates current positions for all satellites and caches them."""
        t_now = self.ts.now()
        dt_now = datetime.now(timezone.utc)
        
        positions = []
        with self.lock:
            sat_list = list(self.satellites.values())
            
        for s in sat_list:
            try:
                sat_obj = s["sat_obj"]
                geocentric = sat_obj.at(t_now)
                subpoint = wgs84.subpoint(geocentric)
                
                lat = subpoint.latitude.degrees
                lon = subpoint.longitude.degrees
                alt = subpoint.elevation.km
                
                # Calculate velocity magnitude
                vel_per_s = geocentric.velocity.km_per_s
                velocity = sum(v**2 for v in vel_per_s) ** 0.5
                
                positions.append({
                    "id": s["id"],
                    "name": s["name"],
                    "lat": lat,
                    "lon": lon,
                    "alt": alt,
                    "velocity": velocity,
                    "country": s["country"],
                    "launch_year": s["launch_year"]
                })
            except Exception:
                # Ignore propagation errors for individual satellites at this epoch
                pass
        
        with self.lock:
            self.cached_positions = positions
            self.last_update_time = time.time()

    def _position_updater_loop(self):
        """Runs in background, updating satellite positions every 5 seconds."""
        while True:
            try:
                time.sleep(5)
                self._update_cached_positions()
            except Exception as e:
                print(f"Error in position updater loop: {e}")
                time.sleep(5)

    def get_all_satellites(self) -> list:
        """Returns the cached current positions of all active satellites."""
        with self.lock:
            return self.cached_positions

    def get_satellite_detail(self, norad_id: str, observer_lat: float = None, observer_lon: float = None) -> dict:
        """Returns detailed information for a single satellite."""
        with self.lock:
            sat = self.satellites.get(norad_id)
        if not sat:
            return None
        
        sat_obj = sat["sat_obj"]
        
        # Calculate current position metrics
        t_now = self.ts.now()
        dt_now = datetime.now(timezone.utc)
        try:
            geocentric = sat_obj.at(t_now)
            subpoint = wgs84.subpoint(geocentric)
            lat = subpoint.latitude.degrees
            lon = subpoint.longitude.degrees
            alt = subpoint.elevation.km
            vel_per_s = geocentric.velocity.km_per_s
            velocity = sum(v**2 for v in vel_per_s) ** 0.5
            coverage_radius = calculate_coverage_radius(alt)
        except Exception:
            lat, lon, alt, velocity, coverage_radius = 0.0, 0.0, 0.0, 0.0, 0.0

        # Calculate inclination (degrees)
        inclination = 0.0
        try:
            inclination = math.degrees(sat_obj.model.inclo)
        except:
            pass

        # Calculate orbital period (minutes)
        no_kozai = sat_obj.model.no_kozai
        period_minutes = (2.0 * math.pi) / no_kozai if no_kozai > 0 else 90.0
        period_minutes = max(80.0, min(1440.0, period_minutes))

        # Classify orbit type
        if alt < 2000:
            orbit_type = "LEO"
        elif 2000 <= alt < 35000:
            orbit_type = "MEO"
        elif 35000 <= alt <= 36500:
            orbit_type = "GEO"
        else:
            orbit_type = "HEO"

        # Calculate next pass relative to observer (if provided, else default to current target)
        next_pass = "No pass in next 24h"
        if observer_lat is not None and observer_lon is not None:
            try:
                observer = wgs84.latlon(observer_lat, observer_lon)
                t0 = self.ts.now()
                t1 = self.ts.from_datetime(dt_now + timedelta(days=1))
                times, events = sat_obj.find_events(observer, t0, t1, altitude_degrees=10.0)
                if len(times) > 0:
                    for ti, event in zip(times, events):
                        if event == 0: # Rise event
                            next_pass = ti.utc_datetime().strftime("%Y-%m-%d %H:%M:%S UTC")
                            break
                    if next_pass == "No pass in next 24h" and len(times) > 0:
                        next_pass = times[0].utc_datetime().strftime("%Y-%m-%d %H:%M:%S UTC")
            except Exception:
                pass

        # Calculate apogee and perigee (km) from Keplerian parameters
        apogee = 0.0
        perigee = 0.0
        try:
            ecco = sat_obj.model.ecco
            no_kozai = sat_obj.model.no_kozai
            n_rad_s = no_kozai / 60.0
            a_km = (398600.4418 / (n_rad_s ** 2)) ** (1.0 / 3.0)
            apogee = a_km * (1.0 + ecco) - 6378.137
            perigee = a_km * (1.0 - ecco) - 6378.137
            apogee = max(0.0, apogee)
            perigee = max(0.0, perigee)
        except Exception:
            pass

        return {
            "id": sat["id"],
            "name": sat["name"],
            "line1": sat["line1"],
            "line2": sat["line2"],
            "country": sat["country"],
            "launch_year": sat["launch_year"],
            "lat": lat,
            "lon": lon,
            "alt": alt,
            "velocity": velocity,
            "coverage_radius": coverage_radius,
            "inclination": inclination,
            "orbital_period": period_minutes,
            "orbit_type": orbit_type,
            "next_pass": next_pass,
            "apogee": apogee,
            "perigee": perigee,
            "last_updated": dt_now.strftime("%Y-%m-%d %H:%M:%S UTC")
        }

    def get_satellite_orbit(self, norad_id: str) -> dict:
        """
        Calculates and returns:
        1. 3D orbit line points (latitude, longitude, altitude) for one full orbital period.
        2. Ground track segments:
           - 'current': path for now - 5m to now + 5m
           - 'next_3h': path for now + 5m to now + 3h
           - 'outside': path for now + 3h to now + 6h
        3. Instantaneous coverage footprint radius (in meters) and center coordinate.
        """
        with self.lock:
            sat = self.satellites.get(norad_id)
        if not sat:
            return None
        
        sat_obj = sat["sat_obj"]
        
        # Calculate orbital period in minutes
        # no_kozai is radians/minute. Period = 2*pi/no_kozai
        no_kozai = sat_obj.model.no_kozai
        period_minutes = (2.0 * 3.1415926535) / no_kozai if no_kozai > 0 else 90.0
        
        # Ensure period makes sense (bounded between 80m and 1440m for normal orbits)
        period_minutes = max(80.0, min(1440.0, period_minutes))
        
        # Generate 3D closed-orbit points
        orbit_points = []
        t_now = datetime.now(timezone.utc)
        
        # Draw closed loop relative to the inertial space
        # Sample points over 1 orbital period
        steps_orbit = 120
        for i in range(steps_orbit):
            dt = t_now + timedelta(minutes=(i * period_minutes / steps_orbit))
            t = self.ts.from_datetime(dt)
            try:
                geocentric = sat_obj.at(t)
                subpoint = wgs84.subpoint(geocentric)
                orbit_points.append([
                    subpoint.longitude.degrees,
                    subpoint.latitude.degrees,
                    subpoint.elevation.km * 1000.0 # meters for Cesium
                ])
            except Exception:
                pass
                
        # Generate time-dynamic ground track points (lat, lon, alt)
        # We project the path from t_now - 5 minutes to t_now + 6 hours
        ground_track_raw = []
        steps_track = 180
        total_time_range_min = 365.0 # 6 hours + 5 minutes
        
        for i in range(steps_track):
            dt = t_now - timedelta(minutes=5) + timedelta(minutes=(i * total_time_range_min / steps_track))
            t = self.ts.from_datetime(dt)
            try:
                geocentric = sat_obj.at(t)
                subpoint = wgs84.subpoint(geocentric)
                ground_track_raw.append({
                    "lon": subpoint.longitude.degrees,
                    "lat": subpoint.latitude.degrees,
                    "alt": subpoint.elevation.km,
                    "time": dt
                })
            except Exception:
                pass
                
        # Segment ground track
        segmented_track = segment_orbit_points(ground_track_raw, t_now)
        
        # Current status for footprint
        detail = self.get_satellite_detail(norad_id)
        
        return {
            "id": norad_id,
            "name": sat["name"],
            "orbit_path": orbit_points,
            "ground_track": segmented_track,
            "coverage_radius": detail["coverage_radius"] if detail else 0.0,
            "lat": detail["lat"] if detail else 0.0,
            "lon": detail["lon"] if detail else 0.0,
            "alt": detail["alt"] if detail else 0.0,
        }
