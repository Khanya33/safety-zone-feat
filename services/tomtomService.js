import axios from 'axios';

/**
 * Fetches both Traffic Incidents and Geofencing Reports from TomTom.
 * @param {string|number} lat - Latitude of the user
 * @param {string|number} lon - Longitude of the user
 */
export const getSafetyData = async (lat, lon) => {
    // 1. Pull Keys from .env
    const TRAFFIC_KEY = process.env.TOMTOM_API_KEY;
    const GEOFENCE_KEY = process.env.TOMTOM_GEOFENCING_KEY;
    const PROJECT_ID = process.env.TOMTOM_PROJECT_ID;

    // 2. Format Coordinates
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);

    // --- TRAFFIC SETUP (Bounding Box) ---
    const offset = 0.1; 
    const bbox = `${longitude - offset},${latitude - offset},${longitude + offset},${latitude + offset}`;
    const trafficUrl = `https://api.tomtom.com/traffic/services/5/incidentDetails?key=${TRAFFIC_KEY}&bbox=${bbox}&fields={incidents{type,geometry{type,coordinates},properties{iconCategory,magnitudeOfDelay,events{description}}}}&language=en-GB`;

    // --- GEOFENCING SETUP (Point Report) ---
    // TomTom Geofencing requires Longitude first: lon,lat
    const geofenceUrl = `https://api.tomtom.com/geofencing/1/report/${PROJECT_ID}?key=${GEOFENCE_KEY}&point=${longitude},${latitude}`;

    try {
        // 3. Execute both requests simultaneously for better performance
        const [trafficResponse, geofenceResponse] = await Promise.all([
            axios.get(trafficUrl),
            axios.get(geofenceUrl)
        ]);

        // 4. Combine and Return Data
        return {
            trafficIncidents: trafficResponse.data.incidents || [],
            // 'inside' contains the danger zones the user is currently in
            dangerZones: {
                inside: geofenceResponse.data.inside.features || [],
                nearby: geofenceResponse.data.outside.features || []
            }
        };
    } catch (error) {
        console.error("TomTom Combined Service Error:", error.response?.data || error.message);
        throw new Error("Could not fetch safety data from TomTom.");
    }
};