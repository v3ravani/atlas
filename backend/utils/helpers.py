import math
from datetime import datetime, timedelta, timezone

# Standard WGS84 Earth radius in km
EARTH_RADIUS_KM = 6371.0

def calculate_coverage_radius(altitude_km: float) -> float:
    """
    Calculates the ground coverage footprint radius (in meters) for a satellite.
    Uses the spherical Earth approximation:
    theta = arccos(R_earth / (R_earth + h))
    radius_meters = R_earth * theta * 1000
    """
    if altitude_km <= 0:
        return 0.0
    
    # Bound the ratio to prevent floating point domain errors
    ratio = EARTH_RADIUS_KM / (EARTH_RADIUS_KM + altitude_km)
    ratio = max(0.0, min(1.0, ratio))
    
    theta_radians = math.acos(ratio)
    radius_meters = EARTH_RADIUS_KM * theta_radians * 1000.0
    return radius_meters

def segment_orbit_points(points: list, now_dt: datetime) -> dict:
    """
    Groups a list of dict points with timestamps into three segments:
    - 'current': Points close to 'now' (within +/- 5 minutes)
    - 'next_3h': Points from now + 5 minutes to now + 3 hours
    - 'outside': Points beyond now + 3 hours
    
    Each point is a dict: {'lat': float, 'lon': float, 'alt': float, 'time': datetime}
    Returns a dict with key lists: {'current': [...], 'next_3h': [...], 'outside': [...]}
    where each item is a coordinate pair/triplet [lon, lat, alt] (standard GeoJSON/Cesium format).
    """
    current_segment = []
    next_3h_segment = []
    outside_segment = []
    
    three_hours_later = now_dt + timedelta(hours=3)
    five_min_ago = now_dt - timedelta(minutes=5)
    five_min_later = now_dt + timedelta(minutes=5)
    
    # Sort points by time just in case
    sorted_points = sorted(points, key=lambda p: p['time'])
    
    for p in sorted_points:
        t = p['time']
        coord = [p['lon'], p['lat'], p['alt'] * 1000.0] # Convert km altitude to meters for Cesium
        
        if five_min_ago <= t <= five_min_later:
            current_segment.append(coord)
        elif five_min_later < t <= three_hours_later:
            next_3h_segment.append(coord)
        elif t > three_hours_later:
            outside_segment.append(coord)
            
    # For visual continuity in polylines, let's overlap the boundaries by 1 point
    # current_segment should connect to next_3h_segment
    if current_segment and next_3h_segment:
        next_3h_segment.insert(0, current_segment[-1])
    if next_3h_segment and outside_segment:
        outside_segment.insert(0, next_3h_segment[-1])
        
    return {
        "current": current_segment,
        "next_3h": next_3h_segment,
        "outside": outside_segment
    }
