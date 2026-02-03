import { getSafetyData } from '../services/tomtomService.js';

export const getNearbySafetyZones = async (req, res) => {
    try {
        const { lat, lon } = req.query;

        // 1. Validation
        if (!lat || !lon) {
            return res.status(400).json({ message: "Latitude and Longitude are required." });
        }

        // 2. Fetch the combined data from our new service
        const { trafficIncidents, dangerZones } = await getSafetyData(lat, lon);

        // 3. Determine Safety Status
        // If the 'inside' array has items, the user is physically in a danger zone.
        const isUserInDanger = dangerZones.inside.length > 0;
        
        const status = isUserInDanger ? "DANGER" : (trafficIncidents.length > 0 ? "CAUTION" : "SAFE");

        // 4. Send the structured response
        res.status(200).json({
            success: true,
            status: status,
            summary: {
                trafficIncidentCount: trafficIncidents.length,
                activeDangerZones: dangerZones.inside.length,
                nearbyDangerZones: dangerZones.nearby.length
            },
            data: {
                traffic: trafficIncidents,
                geofencing: dangerZones
            }
        });

    } catch (error) {
        // Log the error for the developer and send a friendly message to the user
        console.error("Controller Error:", error.message);
        res.status(500).json({ 
            success: false, 
            message: "An error occurred while calculating your safety status." 
        });
    }
};