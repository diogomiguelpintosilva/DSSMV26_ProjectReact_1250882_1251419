import * as Location from 'expo-location';
import { DISTANCIA_MINIMA_GPS_METROS } from '../config';

// Acesso ao GPS do telemóvel (com a biblioteca expo-location).

// Pede ao utilizador a permissão de localização. Devolve true se for concedida.
export async function pedirPermissao() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

// Começa a receber posições. A função aoReceber recebe { latitude, longitude, instante }.
// Só chega uma posição nova depois de o utilizador andar DISTANCIA_MINIMA_GPS_METROS.
// Devolve um objeto com remove(): chamar para parar de receber posições.
export async function vigiar(aoReceber) {
  return Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      distanceInterval: DISTANCIA_MINIMA_GPS_METROS,
    },
    (localizacao) => {
      aoReceber({
        latitude: localizacao.coords.latitude,
        longitude: localizacao.coords.longitude,
        instante: localizacao.timestamp,
      });
    }
  );
}
