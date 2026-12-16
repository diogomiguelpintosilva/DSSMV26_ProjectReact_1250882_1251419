import { Vibration } from 'react-native';
import { dispatcher } from '../flux/dispatcher';
import { ActionTypes } from '../flux/actionTypes';
import AtividadeStore from '../stores/AtividadeStore';
import RotasStore from '../stores/RotasStore';
import Atividade from '../modelo/Atividade';
import PontoGPS from '../modelo/PontoGPS';
import AvisoDesvio from '../modelo/AvisoDesvio';
import LembreteMultimedia from '../modelo/LembreteMultimedia';
import { pedirPermissao, vigiar } from '../servicos/gps';
import { distanciaEntre, encherRota, distanciaAoPontoMaisProximo } from '../utilitarios/geo';
import {
  PASSO_ROTA_METROS,
  TOLERANCIA_DESVIO_METROS,
  INTERVALO_LEMBRETE_MS,
} from '../config';

// Actions da atividade (UC2, UC5, UC6, UC10, UC11): GPS, tempo, desvio e lembretes.
// O que não é estado (GPS, temporizadores, rota "cheia") fica aqui, nestas variáveis.

let vigia = null;        // subscrição do GPS (tem remove())
let relogio = null;      // temporizador do tempo decorrido
let lembretes = null;    // temporizador dos lembretes
let rotaCheia = [];      // rota com um ponto a cada PASSO_ROTA_METROS
let ultimoPonto = null;  // última posição recebida

function erro(mensagem) {
  dispatcher.dispatch({ tipo: ActionTypes.ATIVIDADE_ERRO, mensagem });
}

// Pára o GPS e os temporizadores.
function parar() {
  if (vigia) vigia.remove();
  if (relogio) clearInterval(relogio);
  if (lembretes) clearInterval(lembretes);
  vigia = null;
  relogio = null;
  lembretes = null;
}

// Chamada por cada posição nova do GPS.
function aoReceberPosicao(posicao) {
  const ponto = new PontoGPS(posicao.latitude, posicao.longitude, posicao.instante);

  // distância e velocidade desde a posição anterior
  let incrementoM = 0;
  let velocidadeKmh = 0;
  if (ultimoPonto) {
    incrementoM = distanciaEntre(ultimoPonto, ponto);
    const segundos = (ponto.instante - ultimoPonto.instante) / 1000;
    if (segundos > 0) velocidadeKmh = (incrementoM / segundos) * 3.6;
  }
  ultimoPonto = ponto;
  dispatcher.dispatch({ tipo: ActionTypes.POSICAO_RECEBIDA, ponto, incrementoM, velocidadeKmh });

  verificarDesvio(ponto);
}

// Desvio da rota (UC10): distância ao ponto mais próximo da rota. Avisa uma só vez
// por saída; quando o utilizador volta à rota, fica pronto para avisar de novo.
function verificarDesvio(ponto) {
  if (rotaCheia.length === 0) return; // modo livre: não há rota de referência
  const distancia = distanciaAoPontoMaisProximo(ponto, rotaCheia);
  const { foraDaRota } = AtividadeStore.getState();
  if (distancia > TOLERANCIA_DESVIO_METROS && !foraDaRota) {
    const aviso = new AvisoDesvio(Date.now(), distancia);
    dispatcher.dispatch({ tipo: ActionTypes.AVISO_DESVIO, aviso });
    Vibration.vibrate([0, 400, 200, 400]);
  } else if (distancia <= TOLERANCIA_DESVIO_METROS && foraDaRota) {
    dispatcher.dispatch({ tipo: ActionTypes.VOLTOU_A_ROTA });
  }
}

// Começa a atividade com a rota escolhida. Devolve true se começou.
export async function iniciarAtividade() {
  const rota = RotasStore.getState().rotaEscolhida;
  if (!rota) {
    erro('Escolha uma rota ou o modo livre.');
    return false;
  }
  if (AtividadeStore.getState().emCurso) return true;

  const permitido = await pedirPermissao();
  if (!permitido) {
    erro('Sem permissão de localização. Ative-a nas definições do telemóvel.');
    return false;
  }

  parar();
  const inicio = Date.now();
  ultimoPonto = null;
  rotaCheia = encherRota(rota.pontos, PASSO_ROTA_METROS);
  dispatcher.dispatch({ tipo: ActionTypes.ATIVIDADE_INICIADA, rota, inicio });

  // tempo decorrido, de segundo a segundo
  relogio = setInterval(() => {
    dispatcher.dispatch({ tipo: ActionTypes.TEMPO_PASSOU, tempoMs: Date.now() - inicio });
  }, 1000);

  // lembrete para tirar fotos e gravar vídeos (UC11)
  lembretes = setInterval(() => {
    dispatcher.dispatch({
      tipo: ActionTypes.LEMBRETE_EMITIDO,
      lembrete: new LembreteMultimedia(Date.now(), INTERVALO_LEMBRETE_MS),
    });
    Vibration.vibrate(300);
  }, INTERVALO_LEMBRETE_MS);

  try {
    vigia = await vigiar(aoReceberPosicao);
  } catch (e) {
    parar();
    erro('Não foi possível obter a localização.');
    return false;
  }
  return true;
}

// Termina a atividade e devolve a Atividade com tudo o que foi registado.
export function terminarAtividade() {
  parar();
  const estado = AtividadeStore.getState();
  const atividade = new Atividade(estado.inicio, estado.rota);
  atividade.dataHoraFim = Date.now();
  atividade.tempoDecorrido = atividade.dataHoraFim - estado.inicio;
  atividade.distanciaTotal = estado.distanciaM;
  atividade.velocidadeMedia =
    atividade.tempoDecorrido > 0
      ? (estado.distanciaM / (atividade.tempoDecorrido / 1000)) * 3.6
      : 0;
  atividade.percurso = estado.percurso;
  atividade.telemetria = estado.telemetria;
  atividade.avisos = estado.avisos;
  atividade.lembretes = estado.lembretes;
  dispatcher.dispatch({ tipo: ActionTypes.ATIVIDADE_TERMINADA, atividade });
  return atividade;
}

// Fecha o lembrete que está no ecrã.
export function fecharLembrete() {
  dispatcher.dispatch({ tipo: ActionTypes.LEMBRETE_FECHADO });
}

// Pára o GPS e os temporizadores sem terminar a atividade (por exemplo, ao sair do ecrã).
export function abandonarAtividade() {
  parar();
}
