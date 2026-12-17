import Store from '../flux/Store';
import { ActionTypes } from '../flux/actionTypes';

const ESTADO_INICIAL = {
    itens: [],     // Foto e Video já enviados para o Firebase, pela ordem em que ficaram prontos
    aEnviar: 0,    // quantos ficheiros estão a ser enviados neste momento
    erro: null,    // mensagem do último envio que falhou
};

// Guarda as fotos e os vídeos da atividade em curso
class MultimediaStore extends Store {
    constructor() {
        super(ESTADO_INICIAL);
    }

    tratar(action) {
        const e = this.estado;
        switch (action.tipo) {
            case ActionTypes.ATIVIDADE_INICIADA:
                this.estado = ESTADO_INICIAL; // cada atividade começa sem capturas
                break;
            case ActionTypes.MULTIMEDIA_ENVIO_PEDIDO:
                this.estado = { ...e, aEnviar: e.aEnviar + 1, erro: null };
                break;
            case ActionTypes.MULTIMEDIA_ADICIONADA:
                this.estado = {
                    ...e,
                    aEnviar: Math.max(0, e.aEnviar - 1),
                    itens: [...e.itens, action.item],
                };
                break;
            case ActionTypes.MULTIMEDIA_ERRO:
                this.estado = { ...e, aEnviar: Math.max(0, e.aEnviar - 1), erro: action.mensagem };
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

export default new MultimediaStore();