// Valores de configuração da aplicação.



// --- Firebase

// Chave da API Web do projeto Firebase (a mesma do ProjectDroid).
    export const FIREBASE_API_KEY = 'AIzaSyBtXZgijThuMFkOlywY2EXkGqfxfnNbxAk';

// Identificador do projeto, usado no endereço do Firestore.
export const FIREBASE_PROJECT_ID = 'wayline-bd8ac';




// --- Endereços das APIs
export const URL_LOGIN =
    'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' +
    FIREBASE_API_KEY;
export const URL_REGISTAR =
    'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' +
    FIREBASE_API_KEY;
export const URL_RENOVAR_TOKEN =
    'https://securetoken.googleapis.com/v1/token?key=' + FIREBASE_API_KEY;
export const URL_FIRESTORE =
    'https://firestore.googleapis.com/v1/projects/' + FIREBASE_PROJECT_ID +
    '/databases/(default)/documents';



// Firebase Storage (fotos e vídeos). O nome do bucket aparece no separador Storage da
// consola do Firebase (gs://<nome>); se for diferente deste, é só alterar aqui.
export const FIREBASE_STORAGE_BUCKET = FIREBASE_PROJECT_ID + '.firebasestorage.app';
export const URL_STORAGE =
    'https://firebasestorage.googleapis.com/v0/b/' + FIREBASE_STORAGE_BUCKET;

// Roteamento a pé pelas ruas (as coordenadas vão no formato longitude,latitude).
export const URL_OSRM = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/';




// --- Exercício

// Só chega uma nova posição GPS depois de o utilizador andar 5 metros.
    export const DISTANCIA_MINIMA_GPS_METROS = 5;

// Distância à rota a partir da qual há desvio.
export const TOLERANCIA_DESVIO_METROS = 30;

// Espaço máximo entre dois pontos da rota depois de a "encher".
export const PASSO_ROTA_METROS = 10;

// Intervalo entre lembretes para tirar fotos e vídeos (2 minutos).
export const INTERVALO_LEMBRETE_MS = 2 * 60 * 1000;



// --- Vídeo resumo
// Duração máxima do vídeo resumo (2 minutos).
export const VIDEO_RESUMO_MAX_MS = 120000;
// Tempo que cada foto fica no vídeo resumo (3 segundos).
export const DURACAO_FOTO_NO_RESUMO_MS = 3000;