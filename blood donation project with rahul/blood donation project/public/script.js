console.log("script.js loaded");

let map;
let markersLayer;

// ---------- MAP INIT ----------
function initMap(lat, lon) {
  if (map) {
    map.remove();
  }

  map = L.map("map").setView([lat, lon], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);

  // USER LOCATION
  L.marker([lat, lon])
    .addTo(markersLayer)
    .bindPopup("📍 You are here")
    .openPopup();
}

// ---------- JITTER (SPREAD MARKERS) ----------
function jitter(value) {
  return value + (Math.random() - 0.5) * 0.004;
}

// ---------- REGISTER ----------
function registerDonor() {
  console.log("registerDonor clicked");

  const name = document.getElementById("name").value.trim();
  const bloodGroup = document
    .getElementById("bloodGroup")
    .value.replace(/\s+/g, "")
    .toUpperCase();
  const phone = document.getElementById("phone").value.trim();

  if (!name || !bloodGroup || !phone) {
    alert("All fields required");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetch("/api/donors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bloodGroup,
          phone,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        })
      })
        .then(res => res.json())
        .then(data => {
          alert(data.message);
          console.log("REGISTER RESPONSE:", data);
        })
        .catch(err => console.error(err));
    },
    () => alert("Please allow location access")
  );
}

// ---------- FIND DONORS ----------
function findDonors() {
  console.log("findDonors clicked");

  const bloodGroup = document
    .getElementById("searchBlood")
    .value.replace(/\s+/g, "")
    .toUpperCase();

  if (!bloodGroup) {
    alert("Enter blood group");
    return;
  }

  const loader = document.getElementById("loader");
  const list = document.getElementById("donorList");

  list.innerHTML = "";
  loader.classList.remove("hidden");

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      initMap(lat, lon);

      fetch(
        `/api/donors/nearby?bloodGroup=${encodeURIComponent(bloodGroup)}&latitude=${lat}&longitude=${lon}`
      )
        .then(res => res.json())
        .then(data => {
          loader.classList.add("hidden");
          markersLayer.clearLayers();

          // USER AGAIN (after clear)
          L.marker([lat, lon])
            .addTo(markersLayer)
            .bindPopup("📍 You are here");

          if (!data || data.length === 0) {
            list.innerHTML = "<li>No donors found</li>";
            return;
          }

          const bounds = [];

          data.forEach(d => {
            // LIST
            const li = document.createElement("li");
            li.textContent =
              `${d.name} | ${d.bloodGroup} | ${d.phone} | ${d.distance} km`;
            list.appendChild(li);

            // MAP MARKER (SPREAD)
            const donorLat = jitter(d.latitude);
            const donorLon = jitter(d.longitude);

            const marker = L.marker([donorLat, donorLon])
              .addTo(markersLayer)
              .bindPopup(`
                <b>${d.name}</b><br/>
                Blood: ${d.bloodGroup}<br/>
                Phone: ${d.phone}<br/>
                Distance: ${d.distance} km
              `);

            bounds.push([donorLat, donorLon]);
          });

          // AUTO FIT MAP TO ALL DONORS
          if (bounds.length > 0) {
            bounds.push([lat, lon]);
            map.fitBounds(bounds, { padding: [40, 40] });
          }
        })
        .catch(err => {
          loader.classList.add("hidden");
          console.error(err);
        });
    },
    () => {
      loader.classList.add("hidden");
      alert("Please allow location access");
    }
  );
}