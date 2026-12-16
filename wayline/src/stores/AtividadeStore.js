import Store from '../flux/Store';
import { ActionTypes } from '../flux/actionTypes';
import Telemetria from '../modelo/Telemetria';

const ESTADO_INICIAL = {
  emCurso: false,          // true enquanto a atividade decorre
  rota: null,              // rota seguida (ou o modo livre)
  inicio: 0,               // instante de início (milissegundos)
  tempoMs: 0,              // tempo decorrido
  distanciaM: 0,           // distância percorrida, em metros
  velocidadeKmh: 0,        // velocidade atual
  percurso: [],            // PontoGPS percorridos
  telemetria: [],          // Telemetria de cada posição recebida
  avisos: [],              // AvisoDesvio emitidos
  lembretes: [],           // LembreteMultimedia emitidos
  foraDaRota: false,       // true enquanto o utilizador está afastado da rota
  lembreteVisivel: false,  // true enquanto o lembrete está no ecrã
  ultimaAtividade: null,   // Atividade terminada (para o resumo)
  erro: null,              // mensagem de erro (por exemplo, sem permissão de GPS)
};

// Guarda tudo o que se passa durante uma atividade.
class AtividadeStore extends Store {
  constructor() {
    super(ESTADO_INICIAL);
  }

  tratar(action) {
    const e = this.estado;
    switch (action.tipo) {
      case ActionTypes.ATIVIDADE_INICIADA:
        this.estado = {
          ...ESTADO_INICIAL,
          emCurso: true,
          rota: action.rota,
          inicio: action.inicio,
        };
        break;
      case ActionTypes.POSICAO_RECEBIDA:
        this.estado = {
          ...e,
          percurso: [...e.percurso, action.ponto],
          distanciaM: e.distanciaM + action.incrementoM,
          velocidadeKmh: action.velocidadeKmh,
          telemetria: [
            ...e.telemetria,
            new Telemetria(e.tempoMs, action.velocidadeKmh, action.ponto.instante),
          ],
        };
        break;
      case ActionTypes.TEMPO_PASSOU:
        this.estado = { ...e, tempoMs: action.tempoMs };
        break;
      case ActionTypes.AVISO_DESVIO:
        this.estado = { ...e, foraDaRota: true, avisos: [...e.avisos, action.aviso] };
        break;
      case ActionTypes.VOLTOU_A_ROTA:
        this.estado = { ...e, foraDaRota: false };
        break;
      case ActionTypes.LEMBRETE_EMITIDO:
        this.estado = {
          ...e,
          lembreteVisivel: true,
          lembretes: [...e.lembretes, action.lembrete],
        };
        break;
      case ActionTypes.LEMBRETE_FECHADO:
        this.estado = { ...e, lembreteVisivel: false };
        break;
      case ActionTypes.ATIVIDADE_TERMINADA:
        this.estado = { ...e, emCurso: false, ultimaAtividade: action.atividade };
        break;
      case ActionTypes.ATIVIDADE_ERRO:
        this.estado = { ...e, erro: action.mensagem };
        break;
      case ActionTypes.LOGOUT:
        this.estado = ESTADO_INICIAL;
        break;
      default:
        return; // action que não interessa a esta store
    }
    this.emitirMudanca();
  }
}

export default new AtividadeStore();
