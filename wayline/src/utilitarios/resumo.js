import Video from '../modelo/Video';
import { VIDEO_RESUMO_MAX_MS, DURACAO_FOTO_NO_RESUMO_MS } from '../config';

// Utilitários do vídeo resumo: a sequência de fotos e vídeos de uma atividade.

// Converte uma Foto ou um Video (ou uma entrada já convertida) numa entrada simples
// { tipo: 'FOTO' | 'VIDEO', caminho, instante, duracaoMs }, que é o que se guarda no histórico.
export function comoEntrada(m) {
    if (m.tipo) return m;
    if (m instanceof Video) {
        return { tipo: 'VIDEO', caminho: m.caminho, instante: m.instante, duracaoMs: m.duracaoMs };
    }
    return { tipo: 'FOTO', caminho: m.caminho, instante: m.instante, duracaoMs: 0 };
}

// Monta a sequência do vídeo resumo: as capturas por ordem de instante, cada foto durante
// 3 segundos e cada vídeo durante a sua duração, até ao máximo de 2 minutos.
// Devolve { itens: [{ tipo, caminho, duracaoMs }], totalMs }.
export function montarSequencia(
    entradas,
    maximoMs = VIDEO_RESUMO_MAX_MS,
    fotoMs = DURACAO_FOTO_NO_RESUMO_MS
) {
    const ordenadas = entradas.map(comoEntrada).sort((a, b) => a.instante - b.instante);
    const itens = [];
    let totalMs = 0;
    for (const e of ordenadas) {
        const restante = maximoMs - totalMs;
        if (restante <= 0) break;
        const pretendida = e.tipo === 'VIDEO' ? Math.max(1000, e.duracaoMs || 0) : fotoMs;
        const duracaoMs = Math.min(pretendida, restante); // o último item pode ser cortado
        itens.push({ tipo: e.tipo, caminho: e.caminho, duracaoMs });
        totalMs += duracaoMs;
    }
    return { itens, totalMs };
}
