// services/recoService.js
const restaurantModel = require('../models/restaurantModel');
const { normalizeDistanceScore, normalizeRatingScore } = require('../utils/normalize');

// Bobot skor
const WEIGHT_DISTANCE = 0.5;
const WEIGHT_RATING = 0.3;
const WEIGHT_PREFERENCE = 0.2;

async function getRecommendations(userId, userLat, userLon, maxDistance) {
    // 1. Ambil data dasar dari Model Layer
    const nearbyRestos = await restaurantModel.getNearbyRestaurants(userLat, userLon, maxDistance);

    // 2. Ambil preferensi user
    const userPrefs = restaurantModel.getUserPreferences(userId);

    // 3. Hitung skor final setiap restoran
    const scoredRestos = nearbyRestos.map(resto => {
        const prefValue = userPrefs[resto.category] || 0;

        // Normalisasi
        const S_d = normalizeDistanceScore(resto.distance_km, maxDistance);
        const S_r = normalizeRatingScore(resto.avg_rating);
        const S_p = normalizeRatingScore(prefValue);

        // Weighted Sum Model
        const finalScore =
            (WEIGHT_DISTANCE * S_d) +
            (WEIGHT_RATING * S_r) +
            (WEIGHT_PREFERENCE * S_p);

        return {
            id: resto.id,
            name: resto.name,
            category: resto.category,
            avg_rating: resto.avg_rating,
            distance_km: resto.distance_km.toFixed(2),
            finalScore: finalScore.toFixed(4)
        };
    });

    // 4. Sorting descending
    scoredRestos.sort((a, b) => b.finalScore - a.finalScore);

    return scoredRestos;
}

module.exports = { getRecommendations };