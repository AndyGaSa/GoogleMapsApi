import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import styles from './Map.styles';
import { addLocation } from '../redux/actions/actionCreator';

const pinIcon = L.divIcon({ className: '', html: '<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;background:#d81b60;border:2px solid #fff;transform:rotate(-45deg);box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>', iconSize: [22, 22], iconAnchor: [11, 22] });


// Leaflet + OpenStreetMap + Nominatim search: no Google API key needed.
const Map = function () {
  const dispatch = useDispatch();
  const locations = useSelector(({ locationsArray }) => locationsArray);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('');
  const mapRef = useRef(null);
  const markersRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;
    const last = locations[locations.length - 1].geometry.location;
    const map = L.map(containerRef.current).setView([last.lat, last.lng], 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return;
    markersRef.current.clearLayers();
    // Leaflet's default popup is up to 300px wide, wider than the map on a
    // phone, so it spilled past the right edge. Cap it to the actual map
    // width (with padding) and keep it in view via auto-pan.
    const mapWidth = containerRef.current ? containerRef.current.clientWidth : 320;
    // Leaflet's maxWidth is the content width; the wrapper adds ~47px, so
    // leave generous room on narrow maps for the wrapper + auto-pan padding.
    const popupMaxWidth = mapWidth > 600 ? 300 : Math.max(180, mapWidth - 110);
    locations.forEach(({ geometry: { location }, formatted_address: address }) => {
      L.marker([location.lat, location.lng], { icon: pinIcon }).addTo(markersRef.current)
        .bindPopup(address || `${location.lat}, ${location.lng}`, {
          maxWidth: popupMaxWidth,
          minWidth: Math.min(200, popupMaxWidth),
          autoPan: true,
          autoPanPadding: [20, 20],
          keepInView: true,
        });
    });
    const last = locations[locations.length - 1].geometry.location;
    mapRef.current.setView([last.lat, last.lng], 13);
  }, [locations]);

  async function onSearch(event) {
    event.preventDefault();
    if (!query.trim()) {
      setResults([]);
      setStatus('Type a place name to search.');
      return;
    }
    setStatus('');
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`;
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`Search failed (${response.status})`);
      const places = await response.json();
      setResults(Array.isArray(places) ? places : []);
      if (!Array.isArray(places) || places.length === 0) {
        setStatus(`No places found for "${query.trim()}".`);
      }
    } catch (error) {
      setResults([]);
      setStatus('Search failed. Check your connection and try again.');
    }
  }

  function onSelectPlace(place) {
    dispatch(addLocation({
      geometry: { location: { lat: parseFloat(place.lat), lng: parseFloat(place.lon) } },
      name: place.name || place.display_name,
      formatted_address: place.display_name,
    }));
    setResults([]);
    setQuery('');
    setStatus('');
  }

  return (
    <div>
      <form onSubmit={onSearch} style={styles.searchForm}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search place to add marker..."
          aria-label="Search place to add marker"
          style={styles.searchInputStyle}
        />
        <button type="submit" style={styles.searchButton}>Search</button>
      </form>
      {status && <p role="status" style={styles.statusMessage}>{status}</p>}
      {results.length > 0 && (
        <ul style={styles.resultsList}>
          {results.map((place) => (
            <li key={place.place_id}>
              <button type="button" style={styles.resultButton} onClick={() => onSelectPlace(place)}>{place.display_name}</button>
            </li>
          ))}
        </ul>
      )}
      <div ref={containerRef} style={styles.container} aria-label="Map" />
    </div>
  );
};

export default Map;
