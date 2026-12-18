import { dispatcher } from '../flux/dispatcher';
import { ActionTypes } from '../flux/actionTypes';
import RegistoAtividade from '../modelo/RegistoAtividade';
import VideoResumo from '../modelo/VideoResumo';
import MultimediaStore from '../stores/MultimediaStore';
import { Ecras } from '../stores/NavStore';
import * as firestore from '../servicos/firestore';
import { montarSequencia, comoEntrada } from '../utilitarios/resumo';
import { comSessao } from './sessaoActions';
import { navegar } from './navActions';

// Actions do histórico: gravar a atividade terminada, ler o histórico
// e abrir uma atividade

const COLECAO = 'atividades';

// Read: lê as atividades do utilizador (a mais recente primeiro).
export async function carregarHistorico() {
    dispatcher.dispatch({ tipo: ActionTypes.HISTORICO_PEDIDO });
    try {
        const objetos = await comSessao((token, uid) => firestore.listar(token, uid, COLECAO));
        const registos = objetos.map((o) => RegistoAtividade.fromJson(o)).reverse();
        dispatcher.dispatch({ tipo: ActionTypes.HISTORICO_CARREGADO, registos });
    } catch (e) {
        dispatcher.dispatch({ tipo: ActionTypes.HISTORICO_ERRO, mensagem: e.message });
    }
}

// Create: grava a atividade terminada, com as fotos e vídeos já enviados
// para o Firebase e o vídeo resumo que se faz com eles. Devolve true se gravou
export async function guardarAtividade(atividade) {
    atividade.multimedia = MultimediaStore.getState().itens;
    if (atividade.multimedia.length > 0) {
        const { totalMs } = montarSequencia(atividade.multimedia.map(comoEntrada));
        atividade.videoResumo = new VideoResumo(totalMs);
    }
    const registo = RegistoAtividade.de(atividade);

    dispatcher.dispatch({ tipo: ActionTypes.ATIVIDADE_GUARDAR_PEDIDO });
    try {
        await comSessao((token, uid) =>
            firestore.guardar(token, uid, COLECAO, registo.id, registo.toJson(), registo.inicio)
        );
        dispatcher.dispatch({ tipo: ActionTypes.ATIVIDADE_GUARDADA, registo });
        return true;
    } catch (e) {
        dispatcher.dispatch({ tipo: ActionTypes.ATIVIDADE_GUARDAR_ERRO, mensagem: e.message });
        return false;
    }
}

// Abre o detalhe de uma atividade do histórico
export function abrirAtividade(registo) {
    dispatcher.dispatch({ tipo: ActionTypes.ATIVIDADE_ABERTA, registo });
    navegar(Ecras.DETALHE);
}
