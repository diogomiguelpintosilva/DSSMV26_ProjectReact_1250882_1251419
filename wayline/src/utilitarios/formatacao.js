// Formatação de valores para mostrar no ecrã.
function doisDigitos(n) {
    return String(n).padStart(2, '0');
}
// Converte milissegundos em "HH:MM:SS".
export function formatarTempo(ms) {
    const totalSegundos = Math.floor(ms / 1000);
    const horas = Math.floor(totalSegundos / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;
    return `${doisDigitos(horas)}:${doisDigitos(minutos)}:${doisDigitos(segundos)}`;
}
// Velocidade com uma casa decimal, por exemplo "8,4 km/h".
export function formatarVelocidade(kmh) {
    return `${kmh.toFixed(1).replace('.', ',')} km/h`;
}
// Abaixo de 1 km em metros ("850 m"); a partir daí em km com duas casas ("1,25 km").
export function formatarDistancia(metros) {
    if (metros >= 1000) {
        return `${(metros / 1000).toFixed(2).replace('.', ',')} km`;
    }
    return `${Math.round(metros)} m`;
}