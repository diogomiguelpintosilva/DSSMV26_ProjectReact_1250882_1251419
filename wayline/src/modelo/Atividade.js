export default class Atividade {
  constructor(dataHoraInicio, rota) {
    this.dataHoraInicio = dataHoraInicio;
    this.rota = rota;
    this.dataHoraFim = 0;
    this.tempoDecorrido = 0;
    this.velocidadeMedia = 0;
    this.distanciaTotal = 0;
    this.percurso = [];
    this.telemetria = [];
    this.avisos = [];
    this.lembretes = [];
    this.multimedia = [];
    this.videoResumo = null;
  }
}
