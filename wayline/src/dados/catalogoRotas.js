import Rota, { Modo } from '../modelo/Rota';
import PontoGPS from '../modelo/PontoGPS';

// Cria uma rota predefinida a partir de uma lista de [latitude, longitude].
function criar(id, nome, coordenadas) {
    const rota = new Rota(id, nome, Modo.PREDEFINIDA);
    coordenadas.forEach(([lat, lon]) => rota.adicionarPonto(new PontoGPS(lat, lon, 0)));
    return rota;
}

// As rotas predefinidas, iguais para todos os utilizadores.
export function obterPredefinidas() {
    return [
        criar('pre_1', 'Centro do Porto', [
            [41.14582, -8.61398], // Torre dos Clérigos
            [41.1469, -8.611],    // Praça da Liberdade
            [41.14064, -8.61386], // Ribeira
            [41.1399, -8.6094],   // Ponte D. Luís
        ]),
        criar('pre_2', 'Clérigos - Palácio de Cristal', [
            [41.14582, -8.61398],
            [41.147, -8.62],
            [41.1475, -8.6254], // Palácio de Cristal
        ]),
        criar('pre_3', 'Gaia: Jardim do Morro - Afurada', [
            [41.13721, -8.60906], // Jardim do Morro
            [41.13764, -8.61447], // Passeio das Caves
            [41.137, -8.623],     // margem do Douro
            [41.136, -8.63092],   // Afurada
        ]),
    ];
}
