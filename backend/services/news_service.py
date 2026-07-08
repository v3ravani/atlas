import xml.etree.ElementTree as ET
import urllib.request
import threading
import time
from datetime import datetime, timezone
import email.utils

# Expanded RSS feed list for Bloomberg-terminal-style dense news coverage
FEEDS = {
    "World": [
        ("BBC World News", "http://feeds.bbci.co.uk/news/world/rss.xml"),
        ("Al Jazeera English", "https://www.aljazeera.com/xml/rss/all.xml"),
    ],
    "Science": [
        ("BBC Science", "http://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
    ],
    "Space": [
        ("NASA News", "https://www.nasa.gov/news-release/feed/"),
        ("SpaceNews", "https://spacenews.com/feed/"),
    ],
    "Earthquakes": [
        ("USGS Feed", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.atom"),
    ],
    "Defense": [
        ("Defense News", "https://www.defensenews.com/arc/outboundfeeds/rss/?outputType=xml"),
        ("The War Zone", "https://www.thedrive.com/the-war-zone/feed"),
    ],
    "Technology": [
        ("Ars Technica", "https://feeds.arstechnica.com/arstechnica/index"),
        ("TechCrunch", "https://techcrunch.com/feed/"),
    ],
    "Maritime": [
        ("gCaptain", "https://gcaptain.com/feed/"),
    ],
    "Markets": [
        ("CNBC World", "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100727362"),
        ("Financial Times", "https://www.ft.com/rss/home"),
    ],
    "Aviation": [
        ("FlightGlobal", "https://www.flightglobal.com/rss"),
        ("Simple Flying", "https://simpleflying.com/feed/"),
    ],
    "Conflicts": [
        ("BBC Conflict", "http://feeds.bbci.co.uk/news/world/rss.xml"),
    ],
    "Energy": [
        ("OilPrice.com", "https://oilprice.com/rss/main"),
    ],
}

class NewsService:
    def __init__(self):
        self.articles = []
        self.lock = threading.Lock()
        self.last_update_time = 0
        
        # Load fallbacks
        self._initialize_fallbacks()
        
        # Start background update loop
        threading.Thread(target=self._poll_loop, daemon=True).start()

    def _initialize_fallbacks(self):
        """Fallback articles in case we are offline or feeds are blocked."""
        self.articles = [
            {
                "id": "news-fb-1",
                "headline": "ATLAS Geospatial Intelligence Platform — System Online",
                "source": "ATLAS Systems",
                "category": "World",
                "time": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                "link": "#",
                "thumbnail": None
            },
            {
                "id": "news-fb-2",
                "headline": "Global satellite telemetry links verified with CelesTrak orbital database",
                "source": "NASA Spaceflight",
                "category": "Space",
                "time": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                "link": "https://celestrak.org",
                "thumbnail": None
            },
            {
                "id": "news-fb-3",
                "headline": "Aviation network linked to OpenSky ADS-B telemetry servers",
                "source": "Aviation Intel",
                "category": "Aviation",
                "time": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                "link": "https://opensky-network.org",
                "thumbnail": None
            }
        ]

    def _poll_loop(self):
        time.sleep(4)
        while True:
            try:
                self._fetch_all_feeds()
                # Poll news every 10 minutes (600 seconds)
                time.sleep(600)
            except Exception as e:
                print(f"Error in news feeds polling loop: {e}")
                time.sleep(60)

    def _fetch_all_feeds(self):
        merged_articles = []
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        
        for category, feed_list in FEEDS.items():
            for source_name, url in feed_list:
                try:
                    req = urllib.request.Request(url, headers=headers)
                    with urllib.request.urlopen(req, timeout=10) as response:
                        xml_data = response.read()
                        
                        # Parse XML
                        root = ET.fromstring(xml_data)
                        
                        # Detect RSS vs Atom
                        if "feed" in root.tag.lower() or "entry" in [child.tag.split("}")[-1] for child in root]:
                            # Atom Feed
                            entries = root.findall(".//{http://www.w3.org/2005/Atom}entry")
                            for idx, entry in enumerate(entries[:15]):  # Limit per feed
                                title_elem = entry.find("{http://www.w3.org/2005/Atom}title")
                                link_elem = entry.find("{http://www.w3.org/2005/Atom}link")
                                updated_elem = entry.find("{http://www.w3.org/2005/Atom}updated")
                                
                                title = title_elem.text if title_elem is not None else ""
                                link = link_elem.attrib.get("href", "") if link_elem is not None else ""
                                
                                pub_time_str = ""
                                if updated_elem is not None and updated_elem.text:
                                    try:
                                        dt = datetime.fromisoformat(updated_elem.text.replace("Z", "+00:00"))
                                        pub_time_str = dt.strftime("%Y-%m-%d %H:%M:%S UTC")
                                    except:
                                        pub_time_str = updated_elem.text
                                        
                                if title:  # Skip empty titles
                                    merged_articles.append({
                                        "id": f"news-{category}-{source_name[:4]}-{idx}-{int(time.time())}",
                                        "headline": title.strip(),
                                        "source": source_name,
                                        "category": category,
                                        "time": pub_time_str or datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                                        "link": link,
                                        "thumbnail": None
                                    })
                        else:
                            # RSS Feed
                            items = root.findall(".//item")
                            for idx, item in enumerate(items[:15]):  # Limit per feed
                                title_elem = item.find("title")
                                link_elem = item.find("link")
                                pub_date_elem = item.find("pubDate")
                                desc_elem = item.find("description")
                                
                                title = title_elem.text if title_elem is not None else ""
                                link = link_elem.text if link_elem is not None else ""
                                
                                pub_time_str = ""
                                if pub_date_elem is not None and pub_date_elem.text:
                                    try:
                                        parsed_tup = email.utils.parsedate_tz(pub_date_elem.text)
                                        if parsed_tup:
                                            ts = email.utils.mktime_tz(parsed_tup)
                                            dt = datetime.fromtimestamp(ts, timezone.utc)
                                            pub_time_str = dt.strftime("%Y-%m-%d %H:%M:%S UTC")
                                    except:
                                        pub_time_str = pub_date_elem.text
                                        
                                # Check for media thumbnail or description image
                                thumbnail = None
                                media_thumb = item.find("{http://search.yahoo.com/mrss/}thumbnail")
                                if media_thumb is not None:
                                    thumbnail = media_thumb.attrib.get("url")
                                elif media_content := item.find("{http://search.yahoo.com/mrss/}content"):
                                    if "image" in media_content.attrib.get("type", ""):
                                        thumbnail = media_content.attrib.get("url")
                                        
                                if title:  # Skip empty titles
                                    merged_articles.append({
                                        "id": f"news-{category}-{source_name[:4]}-{idx}-{int(time.time())}",
                                        "headline": title.strip(),
                                        "source": source_name,
                                        "category": category,
                                        "time": pub_time_str or datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                                        "link": link,
                                        "thumbnail": thumbnail
                                    })
                                
                except Exception as e:
                    print(f"Failed to fetch or parse feed '{category}' ({source_name}): {e}")
        
        if merged_articles:
            # Sort by time string desc
            def get_sort_key(art):
                t_str = art["time"]
                try:
                    return datetime.strptime(t_str, "%Y-%m-%d %H:%M:%S UTC").timestamp()
                except:
                    return 0.0
            
            merged_articles.sort(key=get_sort_key, reverse=True)
            
            # Deduplicate by headline similarity
            seen_headlines = set()
            deduped = []
            for art in merged_articles:
                # Simple dedup by lowered first 60 chars
                key = art["headline"][:60].lower().strip()
                if key not in seen_headlines:
                    seen_headlines.add(key)
                    deduped.append(art)
            
            with self.lock:
                self.articles = deduped[:100]  # Limit to top 100 articles
                self.last_update_time = time.time()
                print(f"Successfully loaded and merged {len(self.articles)} news articles from {len(FEEDS)} categories.")
                
    def get_all_articles(self) -> list:
        with self.lock:
            return self.articles
