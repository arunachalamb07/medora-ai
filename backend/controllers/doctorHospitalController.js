import { demoStore } from '../utils/demoStore.js';
import { rankDoctors } from '../services/aiService.js';
import { calculateDistanceKm } from '../utils/geo.js';

export const getDoctors = async (req, res) => {
  try {
    const {
      specialization,
      condition,
      search,
      sortBy = 'best_match',
      availableToday,
      onlineOnly,
      hospitalOnly,
      lat,
      lng,
      maxFee,
      mode = 'demo',
    } = req.query;

    let doctors = mode === 'real' ? demoStore.doctors.filter((d) => !d.isDemoProfile) : [...demoStore.doctors];

    if (search) {
      const q = search.toLowerCase();
      doctors = doctors.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q) ||
          d.subSpecialization.toLowerCase().includes(q) ||
          d.hospitalAffiliation.toLowerCase().includes(q)
      );
    }

    const ranked = rankDoctors(doctors, {
      specialization,
      condition,
      sortBy,
      availableTodayOnly: availableToday === 'true',
      onlineOnly: onlineOnly === 'true',
      hospitalOnly: hospitalOnly === 'true',
      userLat: lat !== undefined && lat !== '' ? Number(lat) : null,
      userLng: lng !== undefined && lng !== '' ? Number(lng) : null,
      maxFee: maxFee ? Number(maxFee) : null,
    });

    return res.json({
      count: ranked.length,
      mode,
      disclaimer: 'Demo doctor profiles are clearly marked as fictional demo profiles for prototype evaluation.',
      doctors: ranked,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching doctors', error: err.message });
  }
};

export const getDoctorById = async (req, res) => {
  const doctor = demoStore.doctors.find((d) => d._id === req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });
  return res.json({ doctor });
};

export const compareDoctors = async (req, res) => {
  const ids = (req.query.ids || '').split(',').filter(Boolean).slice(0, 3);
  const docs = demoStore.doctors.filter((d) => ids.includes(d._id));
  return res.json({ doctors: docs });
};

export const getHospitals = async (req, res) => {
  try {
    const { category, search, lat, lng, emergencyOnly, mode = 'demo' } = req.query;
    let facilities = mode === 'real' ? [] : [...demoStore.hospitals];

    if (category && category !== 'All') {
      facilities = facilities.filter((h) => h.category.toLowerCase() === category.toLowerCase());
    }
    if (emergencyOnly === 'true') {
      facilities = facilities.filter((h) => h.emergencyAvailable);
    }
    if (search) {
      const q = search.toLowerCase();
      facilities = facilities.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q) ||
          (h.departments || []).some((dept) => dept.toLowerCase().includes(q))
      );
    }

    const userLat = lat !== undefined && lat !== '' ? Number(lat) : null;
    const userLng = lng !== undefined && lng !== '' ? Number(lng) : null;

    // Optionally fetch real OpenStreetMap Overpass healthcare POIs when GPS coords are provided
    let osmFacilities = [];
    if (userLat !== null && userLng !== null) {
      try {
        const overpassQuery = `[out:json][timeout:6];(node["amenity"~"hospital|clinic|pharmacy|doctors"](around:5000,${userLat},${userLng});way["amenity"~"hospital|clinic|pharmacy"](around:5000,${userLat},${userLng}););out center 18;`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const resp = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: overpassQuery,
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (resp.ok) {
          const data = await resp.json();
          osmFacilities = (data.elements || [])
            .filter((el) => el.tags?.name)
            .map((el) => {
              const pLat = el.lat || el.center?.lat;
              const pLng = el.lon || el.center?.lon;
              const amenity = el.tags.amenity;
              const mappedCat =
                amenity === 'pharmacy'
                  ? 'Pharmacy'
                  : amenity === 'clinic'
                  ? 'Clinic'
                  : amenity === 'doctors'
                  ? 'Clinic'
                  : el.tags.emergency === 'yes'
                  ? 'Emergency'
                  : 'Multi-Specialty';

              return {
                _id: `osm-${el.id}`,
                name: el.tags.name,
                category: mappedCat,
                address: [el.tags['addr:street'], el.tags['addr:city'] || el.tags['addr:suburb']].filter(Boolean).join(', ') || 'OpenStreetMap Verified Location',
                city: el.tags['addr:city'] || 'Nearby Area',
                phone: el.tags.phone || el.tags['contact:phone'] || 'Not listed in OpenStreetMap',
                departments: amenity === 'pharmacy' ? ['Pharmacy'] : ['General Healthcare'],
                facilities: ['OpenStreetMap Live POI'],
                operatingHours: el.tags.opening_hours || 'Verify directly with facility',
                emergencyAvailable: el.tags.emergency === 'yes',
                icuAvailable: false,
                bedAvailabilityIntegrated: false,
                bedSummary: { note: 'Live bed count requires direct hospital HIS integration.' },
                rating: null,
                ratingSource: 'OpenStreetMap Live Data',
                gps: { lat: pLat, lng: pLng },
                isDemo: false,
                source: 'OpenStreetMap',
              };
            });
        }
      } catch {
        // Silently ignore Overpass timeout/offline; demo or local items remain available
      }
    }

    let combined = mode === 'real' ? osmFacilities : [...osmFacilities, ...facilities];
    if (category && category !== 'All') {
      combined = combined.filter((h) => h.category.toLowerCase() === category.toLowerCase());
    }
    if (emergencyOnly === 'true') {
      combined = combined.filter((h) => h.emergencyAvailable);
    }

    const withDistances = combined.map((h) => ({
      ...h,
      distanceKm: userLat !== null && userLng !== null ? calculateDistanceKm(userLat, userLng, h.gps.lat, h.gps.lng) : null,
    }));

    if (userLat !== null && userLng !== null) {
      withDistances.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }

    return res.json({
      count: withDistances.length,
      osmLiveCount: osmFacilities.length,
      facilities: withDistances,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load facilities', error: err.message });
  }
};
