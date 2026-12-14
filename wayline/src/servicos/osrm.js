import { URL_OSRM } from '../config';
import PontoGPS from '../modelo/PontoGPS';

// O serviço aceita poucos pontos por pedido; acima disto escolhem-se pontos igualmente espaçados.
const MAXIMO_PONTOS_PEDIDO = 25;

// Se houver mais pontos do que o serviço aceita, escolhe pontos igualmente espaçados
// (o primeiro e o último ficam sempre).
function escolherPontosChave(pontos) {
    if (pontos.length <= MAXIMO_PONTOS_PEDIDO) return pontos;
    const passo = (pontos.length - 1) / (MAXIMO_PONTOS_PEDIDO - 1);
    const escolhidos = [];
    for (let i = 0; i < MAXIMO_PONTOS_PEDIDO; i++) {
        escolhidos.push(pontos[Math.round(i * passo)]);
    }
    return escolhidos;
}

// Devolve o percurso a pé, pelas ruas, que passa pelos pontos dados e pela ordem deles.
// pontos: lista de { latitude, longitude }. Resultado: lista de PontoGPS.
export async function porRuas(pontos) {
    if (pontos.length < 2) return pontos.map((p) => new PontoGPS(p.latitude, p.longitude, 0));

    // O serviço quer "longitude,latitude" (por esta ordem), separados por ";".
    const coordenadas = escolherPontosChave(pontos)
        .map((p) => p.longitude.toFixed(6) + ',' + p.latitude.toFixed(6))
        .join(';');
    const url = URL_OSRM + coordenadas + '?overview=full&geometries=geojson';

    let resposta;
    try {
        resposta = await fetch(url);
    } catch (e) {
        throw new Error('Sem ligação à internet ou servidor indisponível.');
    }

    let json = null;
    try {
        json = await resposta.json();
    } catch (e) {
        // a resposta não veio em JSON
    }
    if (!resposta.ok && !json) {
        throw new Error('O serviço de rotas devolveu o erro ' + resposta.status + '.');
    }
    if (!json || json.code !== 'Ok' || !json.routes || json.routes.length === 0) {
        throw new Error('Não foi possível encontrar um caminho a pé entre os pontos.');
    }

    // A geometria é uma lista de pares [longitude, latitude].
    const pares = json.routes[0].geometry.coordinates;
    if (pares.length < 2) {
        throw new Error('O serviço de rotas devolveu um percurso vazio.');
    }
    return pares.map(([lon, lat]) => new PontoGPS(lat, lon, 0));
}
