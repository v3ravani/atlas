import os
import urllib.request
import time

# CelesTrak categories to merge
GROUPS = [
    "visual",
    "stations",
    "weather",
    "gps-ops",
    "glo-ops",
    "galileo",
    "science",
    "amateur",
    "geo"
]

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "satellites")
FALLBACK_TLE_PATH = os.path.join(DATA_DIR, "fallback_active.tle")
FALLBACK_CSV_PATH = os.path.join(DATA_DIR, "fallback_satcat.csv")

os.makedirs(DATA_DIR, exist_ok=True)

def fetch_group_tle(group):
    url = f"https://celestrak.org/NORAD/elements/gp.php?GROUP={group}&FORMAT=tle"
    headers = {'User-Agent': 'Mozilla/5.0'}
    req = urllib.request.Request(url, headers=headers)
    
    print(f"Downloading TLE group '{group}'...")
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            return response.read().decode('utf-8')
    except Exception as e:
        print(f"Error downloading group {group}: {e}")
        return ""

def main():
    satellites = {} # norad_id -> (name, line1, line2)
    
    for group in GROUPS:
        content = fetch_group_tle(group)
        lines = content.splitlines()
        
        # Read in chunks of 3 lines
        for i in range(0, len(lines) - 2, 3):
            line0 = lines[i].strip()
            line1 = lines[i+1].strip()
            line2 = lines[i+2].strip()
            
            if line1.startswith("1 ") and line2.startswith("2 "):
                norad_id = line1[2:7].strip()
                satellites[norad_id] = (line0, line1, line2)
        
        # Respectful delay between queries
        time.sleep(1.0)
        
    print(f"Total unique satellites downloaded: {len(satellites)}")
    
    if len(satellites) < 700:
        print("Warning: Did not reach minimum of 700 satellites. Adding Starlink to ensure count...")
        content = fetch_group_tle("starlink")
        lines = content.splitlines()
        for i in range(0, len(lines) - 2, 3):
            line0 = lines[i].strip()
            line1 = lines[i+1].strip()
            line2 = lines[i+2].strip()
            if line1.startswith("1 ") and line2.startswith("2 "):
                norad_id = line1[2:7].strip()
                satellites[norad_id] = (line0, line1, line2)
        print(f"Deduplicated total after Starlink: {len(satellites)}")

    # Write merged TLEs to fallback_active.tle
    with open(FALLBACK_TLE_PATH, "w", encoding="utf-8") as f:
        for name, line1, line2 in satellites.values():
            f.write(f"{name}\n{line1}\n{line2}\n")
            
    print(f"Successfully wrote {len(satellites)} satellites to {FALLBACK_TLE_PATH}")
    
    # Also generate a matching basic fallback_satcat.csv to prevent metadata misses
    # Columns: OBJECT_NAME,NORAD_CAT_ID,OWNER,LAUNCH_DATE
    print("Generating basic fallback SATCAT CSV...")
    with open(FALLBACK_CSV_PATH, "w", encoding="utf-8") as f:
        f.write("OBJECT_NAME,OBJECT_ID,NORAD_CAT_ID,OBJECT_TYPE,OPS_STATUS_CODE,OWNER,LAUNCH_DATE,LAUNCH_SITE,DECAY_DATE,PERIOD,INCLINATION,APOGEE,PERIGEE\n")
        for norad_id, (name, line1, line2) in satellites.items():
            # Estimate launch year from line 1
            intldev = line1[9:17].strip()
            owner = "US" # Default mapping
            if name.startswith("ISS"):
                owner = "ISS"
            elif any(c in name for c in ["GPS", "HST", "NOAA"]):
                owner = "US"
            elif "GALILEO" in name:
                owner = "ESA"
            elif any(c in name for c in ["COSMOS", "SOYUZ"]):
                owner = "CIS"
            
            launch_year = "2020"
            if intldev:
                try:
                    yr_digits = int(intldev[0:2])
                    launch_year = f"19{yr_digits}" if yr_digits >= 57 else f"20{yr_digits:02d}"
                except:
                    pass
            
            f.write(f"{name},{intldev},{norad_id},PAY,+,{owner},{launch_year}-01-01,,,,,,\n")
            
    print(f"Successfully wrote SATCAT metadata to {FALLBACK_CSV_PATH}")

if __name__ == "__main__":
    main()
