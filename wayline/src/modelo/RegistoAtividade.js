import Foto from './Foto';
import Video from './Video';
import PontoGPS from './PontoGPS';
import { comoEntrada, montarSequencia } from '../utilitarios/resumo';

function doisDigitos(n) {
  return String(n).padStart(2, '0');
}

export default class RegistoAtividade {
  constructor(id, nomeRota, modo, inicio, tempoMs, distanciaMetros, velocidadeMediaKmh,
              numAvisos, numFotos, numVideos, percurso, multimedia = [], videoResumoMs = 0) {
    this.id = id;
    this.nomeRota = nomeRota;
    this.modo = modo;
    this.inicio = inicio;
    this.tempoMs = tempoMs;
    this.distanciaMetros = distanciaMetros;
    this.velocidadeMediaKmh = velocidadeMediaKmh;
    this.numAvisos = numAvisos;
    this.numFotos = numFotos;
    this.numVideos = numVideos;
    this.percurso = percurso;
    // fotos e vídeos guardados no Firebase: { tipo, caminho, instante, duracaoMs }
    this.multimedia = multimedia;
    this.videoResumoMs = videoResumoMs;
  }

  static de(atividade) {
    const numFotos = atividade.multimedia.filter((m) => m instanceof Foto).length;
    const numVideos = atividade.multimedia.filter((m) => m instanceof Video).length;
    const multimedia = atividade.multimedia.map(comoEntrada);
    return new RegistoAtividade(
      'atv_' + atividade.dataHoraInicio,
      atividade.rota.nome,
      atividade.rota.modo,
      atividade.dataHoraInicio,
      atividade.tempoDecorrido,
      atividade.distanciaTotal,
      atividade.velocidadeMedia,
      atividade.avisos.length,
      numFotos,
      numVideos,
      atividade.percurso,
      multimedia,
      montarSequencia(multimedia).totalMs
    );
  }

  dataFormatada() {
    const d = new Date(this.inicio);
    return (
      doisDigitos(d.getDate()) + '/' + doisDigitos(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' ' + doisDigitos(d.getHours()) + ':' + doisDigitos(d.getMinutes())
    );
  }

  toJson() {
    return {
      id: this.id,
      nomeRota: this.nomeRota,
      modo: this.modo,
      inicio: this.inicio,
      tempoMs: this.tempoMs,
      distanciaM: this.distanciaMetros,
      velMedia: this.velocidadeMediaKmh,
      avisos: this.numAvisos,
      fotos: this.numFotos,
      videos: this.numVideos,
      percurso: this.percurso.map((p) => p.toJson()),
      multimedia: this.multimedia,
      videoResumoMs: this.videoResumoMs,
    };
  }

  static fromJson(obj) {
    return new RegistoAtividade(
      obj.id,
      obj.nomeRota ?? '',
      obj.modo ?? '',
      obj.inicio ?? 0,
      obj.tempoMs ?? 0,
      obj.distanciaM ?? 0,
      obj.velMedia ?? 0,
      obj.avisos ?? 0,
      obj.fotos ?? 0,
      obj.videos ?? 0,
      (obj.percurso ?? []).map((p) => PontoGPS.fromJson(p)),
      obj.multimedia ?? [],
      obj.videoResumoMs ?? 0
    );
  }
}
