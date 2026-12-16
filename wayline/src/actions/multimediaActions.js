import { dispatcher } from '../flux/dispatcher';
import { ActionTypes } from '../flux/actionTypes';
import Foto from '../modelo/Foto';
import Video from '../modelo/Video';
import AtividadeStore from '../stores/AtividadeStore';
import * as storage from '../servicos/storage';
import { comSessao } from './sessaoActions';

// Actions da multimédia: cada foto ou vídeo é enviado para o Firebase Storage
// logo a seguir à captura e fica associado à atividade em curso

// Envia uma captura e regista-a. Devolve true se correu bem
async function enviarCaptura(tipo, uriLocal, duracaoMs) {
    const instante = Date.now();
    const idAtividade = 'atv_' + AtividadeStore.getState().inicio;
    const extensao = tipo === 'FOTO' ? 'jpg' : 'mp4';
    const tipoMime = tipo === 'FOTO' ? 'image/jpeg' : 'video/mp4';

    dispatcher.dispatch({ tipo: ActionTypes.MULTIMEDIA_ENVIO_PEDIDO });
    try {
        const endereco = await comSessao((token, uid) =>
            storage.enviar(
                token,
                'utilizadores/' + uid + '/atividades/' + idAtividade + '/' + instante + '.' + extensao,
                uriLocal,
                tipoMime
            )
        );
        const item = tipo === 'FOTO' ? new Foto(endereco, instante) : new Video(endereco, instante, duracaoMs);
        dispatcher.dispatch({ tipo: ActionTypes.MULTIMEDIA_ADICIONADA, item });
        return true;
    } catch (e) {
        dispatcher.dispatch({ tipo: ActionTypes.MULTIMEDIA_ERRO, mensagem: e.message });
        return false;
    }
}

// Guarda uma foto tirada com a câmara
export function registarFoto(uriLocal) {
    return enviarCaptura('FOTO', uriLocal, 0);
}

// Guarda um vídeo gravado com a câmara
export function registarVideo(uriLocal, duracaoMs) {
    return enviarCaptura('VIDEO', uriLocal, duracaoMs);
}
