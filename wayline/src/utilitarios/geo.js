    // Cálculos com coordenadas GPS. Os pontos têm { latitude, longitude }
    // (é o formato do PontoGPS).
    const RAIO_TERRA_METROS = 6371000;
    function emRadianos(graus) {
        return (graus * Math.PI) / 180;
    }


    // Distância em metros entre dois pontos (fórmula de Haversine).
    export function distanciaEntre(a, b) {
        const dLat = emRadianos(b.latitude - a.latitude);
        const dLon = emRadianos(b.longitude - a.longitude);
        const h =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(emRadianos(a.latitude)) *
            Math.cos(emRadianos(b.latitude)) *
            Math.sin(dLon / 2) ** 2;
        return 2 * RAIO_TERRA_METROS * Math.asin(Math.sqrt(h));
    }


    // Soma das distâncias entre pontos consecutivos (comprimento do percurso).
    export function distanciaTotal(pontos) {
        let total = 0;
        for (let i = 1; i < pontos.length; i++) {
            total += distanciaEntre(pontos[i - 1], pontos[i]);
        }
        return total;
    }


    // Devolve a rota com pontos intermédios, para que dois pontos seguidos
    // nunca estejam a mais de "passo" metros um do outro (por defeito 10 m).
    export function encherRota(pontos, passo = 10) {
        if (pontos.length === 0) return [];
        const resultado = [pontos[0]];
        for (let i = 1; i < pontos.length; i++) {
            const inicio = pontos[i - 1];
            const fim = pontos[i];
            const partes = Math.ceil(distanciaEntre(inicio, fim) / passo);
            for (let k = 1; k < partes; k++) {
                const f = k / partes;
                resultado.push({
                    latitude: inicio.latitude + (fim.latitude - inicio.latitude) * f,
                    longitude: inicio.longitude + (fim.longitude - inicio.longitude) * f,
                });
            }
            resultado.push(fim);
        }
        return resultado;
    }


    // Distância em metros da posição ao ponto da rota que está mais perto.
    // Se a rota estiver vazia devolve Infinity.
    // Usar com a rota já "cheia" (encherRota) para o resultado ser fiável.
    export function distanciaAoPontoMaisProximo(posicao, rota) {
        let menor = Infinity;
        for (const ponto of rota) {
            const d = distanciaEntre(posicao, ponto);
            if (d < menor) menor = d;
        }
        return menor;
    }