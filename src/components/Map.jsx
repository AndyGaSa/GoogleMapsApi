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
    locations.forEach(({ geometry: { location }, formatted_address: address }) => {
      L.marker([location.lat, location.lng], { icon: pinIcon }).addTo(markersRef.current)
        .bindPopup(address || `${location.lat}, ${location.lng}`);
    });
    const last = locations[locations.length - 1].geometry.location;
    mapRef.current.setView([last.lat, last.lng], 13);
  }, [locations]);

  async function onSearch(event) {
    event.preventDefault();
    if (!query.trim()) return;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    setResults(await response.json());
  }

  function onSelectPlace(place) {
    dispatch(addLocation({
      geometry: { location: { lat: parseFloat(place.lat), lng: parseFloat(place.lon) } },
      name: place.name || place.display_name,
      formatted_address: place.display_name,
    }));
    setResults([]);
    setQuery('');
  }

  return (
    <div>
      <form onSubmit={onSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search here and select to add markers..."
          style={{ ...styles.searchInputStyle, marginLeft: 0, left: 'auto' }}
        />
        <button type="submit">Search</button>
      </form>
      {results.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {results.map((place) => (
            <li key={place.place_id}>
              <button type="button" onClick={() => onSelectPlace(place)}>{place.display_name}</button>
            </li>
          ))}
        </ul>
      )}
      <div ref={containerRef} style={styles.container} aria-label="Map" />
    </div>
  );
};

export default Map;
