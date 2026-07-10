// Ensure listing and coordinates exist
let coords = [77.2090, 28.6139]; // Default to New Delhi [lng, lat]
if (listing && listing.geometry && listing.geometry.coordinates && listing.geometry.coordinates.length === 2) {
  coords = listing.geometry.coordinates;
}

const lat = coords[1];
const lng = coords[0];

// Initialize Leaflet Map
const map = L.map('map').setView([lat, lng], 9);

// Add OpenStreetMap Tile Layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Add Marker
const marker = L.marker([lat, lng]).addTo(map);

// Bind Popup and Open It
marker.bindPopup(`<h4>${listing.title}</h4><p>Exact Location will be provided after booking</p>`).openPopup();

