import { dispatcher } from '../flux/dispatcher';
import { ActionTypes } from '../flux/actionTypes';
import Rota, { Modo } from '../modelo/Rota';
import RotasStore from '../stores/RotasStore';
import * as firestore from '../servicos/firestore';
import { porRuas } from '../servicos/osrm';
import { comSessao } from './sessaoActions';
import { voltar } from './navActions';

// Actions das rotas: CRUD no Firestore, escolha da rota
// e planeamento no mapa com o OSRM

const COLECAO = 'rotas';
export const MAXIMO_PONTOS = 25; // limite de pontos marcados numa rota (o OSRM não aceita mais)

function erro(mensagem) {
  dispatcher.dispatch({ tipo: ActionTypes.ROTAS_ERRO, mensagem });
}


// -- Read: rotas criadas pelo utilizador

export async function carregarRotas() {
  dispatcher.dispatch({ tipo: ActionTypes.ROTAS_PEDIDO });
  try {
    const objetos = await comSessao((token, uid) => firestore.listar(token, uid, COLECAO));
    const rotas = objetos.map((o) => Rota.fromJson(o));
    dispatcher.dispatch({ tipo: ActionTypes.ROTAS_CARREGADAS, rotas });
  } catch (e) {
    erro(e.message);
  }
}

// -- Update: renomear

export async function renomearRota(id, nome) {
  const novoNome = nome.trim();
  if (!novoNome) {
    erro('Indique um nome para a rota.');
    return;
  }
  const atual = RotasStore.getState().criadas.find((r) => r.id === id);
  if (!atual) return;
  const rota = Rota.fromJson({ ...atual.toJson(), nome: novoNome });
  try {
    await comSessao((token, uid) => firestore.atualizar(token, uid, COLECAO, rota.id, rota.toJson()));
    dispatcher.dispatch({ tipo: ActionTypes.ROTA_RENOMEADA, rota });
  } catch (e) {
    erro(e.message);
  }
}

// -- Delete: apagar

export async function apagarRota(id) {
  try {
    await comSessao((token, uid) => firestore.apagar(token, uid, COLECAO, id));
    dispatcher.dispatch({ tipo: ActionTypes.ROTA_APAGADA, id });
  } catch (e) {
    erro(e.message);
  }
}

// -- Escolher a rota para a atividade

export function escolherRota(rota) {
  dispatcher.dispatch({ tipo: ActionTypes.ROTA_ESCOLHIDA, rota });
}

export function escolherModoLivre() {
  escolherRota(new Rota('livre', 'Modo livre', Modo.LIVRE));
}

//  -- Planear uma rota no mapa

export function limparPlaneamento() {
  dispatcher.dispatch({ tipo: ActionTypes.PLANEAMENTO_LIMPO });
}

// Marca um ponto no mapa e recalcula o percurso pelas ruas.
export function adicionarPonto(coordenada) {
  if (RotasStore.getState().planeamento.pontos.length >= MAXIMO_PONTOS) {
    erro('Uma rota só pode ter ' + MAXIMO_PONTOS + ' pontos. Desfaça um ponto ou guarde a rota.');
    return;
  }
  const ponto = { latitude: coordenada.latitude, longitude: coordenada.longitude };
  dispatcher.dispatch({ tipo: ActionTypes.PONTO_ADICIONADO, ponto });
  return calcularPercurso();
}

// Retira o último ponto marcado e recalcula o percurso.
export function desfazerPonto() {
  dispatcher.dispatch({ tipo: ActionTypes.PONTO_DESFEITO });
  return calcularPercurso();
}

// Pede ao OSRM o percurso pelas ruas que passa pelos pontos marcados.
async function calcularPercurso() {
  const { pontos } = RotasStore.getState().planeamento;
  if (pontos.length < 2) return;
  dispatcher.dispatch({ tipo: ActionTypes.PERCURSO_PEDIDO });
  try {
    const percurso = await porRuas(pontos);
    dispatcher.dispatch({ tipo: ActionTypes.PERCURSO_CALCULADO, pontos, percurso });
  } catch (e) {
    dispatcher.dispatch({ tipo: ActionTypes.PERCURSO_ERRO, pontos, mensagem: e.message });
  }
}

// -- Create: guardar a rota planeada

export async function guardarRotaPlaneada(nome) {
  const { percurso } = RotasStore.getState().planeamento;
  if (!nome.trim()) {
    erro('Indique um nome para a rota.');
    return;
  }
  if (percurso.length < 2) {
    erro('Marque pelo menos dois pontos no mapa.');
    return;
  }
  const rota = Rota.criada(nome.trim(), percurso);
  try {
    await comSessao((token, uid) =>
        firestore.guardar(token, uid, COLECAO, rota.id, rota.toJson(), Date.now())
    );
    dispatcher.dispatch({ tipo: ActionTypes.ROTA_GUARDADA, rota });
    voltar();
  } catch (e) {
    erro(e.message);
  }
}

// -- Create: guardar o percurso de uma atividade como rota

// Escolhe "quantidade" pontos igualmente espaçados (o primeiro e o último ficam).
function escolherPontos(pontos, quantidade) {
  if (pontos.length <= quantidade) return pontos;
  const passo = (pontos.length - 1) / (quantidade - 1);
  const escolhidos = [];
  for (let i = 0; i < quantidade; i++) escolhidos.push(pontos[Math.round(i * passo)]);
  return escolhidos;
}

// Guarda o percurso feito numa atividade livre como uma rota nova
// Como uma rota só pode ter 25 pontos, ficam só 25 pontos do percurso. Devolve true se guardou.
export async function guardarPercursoComoRota(percurso, nome) {
  if (!nome.trim()) {
    erro('Indique um nome para a rota.');
    return false;
  }
  if (percurso.length < 2) {
    erro('O percurso é demasiado curto para ser guardado como rota.');
    return false;
  }
  const rota = Rota.criada(nome.trim(), escolherPontos(percurso, MAXIMO_PONTOS));
  try {
    await comSessao((token, uid) =>
        firestore.guardar(token, uid, COLECAO, rota.id, rota.toJson(), Date.now())
    );
    dispatcher.dispatch({ tipo: ActionTypes.ROTA_GUARDADA, rota });
    return true;
  } catch (e) {
    erro(e.message);
    return false;
  }
}
