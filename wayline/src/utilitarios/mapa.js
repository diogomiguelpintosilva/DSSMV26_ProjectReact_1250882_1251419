// Região do mapa que mostra todos os pontos de um percurso (com uma pequena margem).
export function regiaoDe(pontos) {
    if (pontos.length === 0) {
        return { latitude: 41.1496, longitude: -8.6109, latitudeDelta: 0.02, longitudeDelta: 0.02 };
    }
    let minLat = pontos[0].latitude, maxLat = pontos[0].latitude;
    let minLon = pontos[0].longitude, maxLon = pontos[0].longitude;
    for (const p of pontos) {
        if (p.latitude < minLat) minLat = p.latitude;
        if (p.latitude > maxLat) maxLat = p.latitude;
        if (p.longitude < minLon) minLon = p.longitude;
        if (p.longitude > maxLon) maxLon = p.longitude;
    }
    return {
        latitude: (minLat + maxLat) / 2,
        longitude: (minLon + maxLon) / 2,
        latitudeDelta: Math.max((maxLat - minLat) * 1.4, 0.005),
        longitudeDelta: Math.max((maxLon - minLon) * 1.4, 0.005),
    };
}
