import Store from '../flux/Store';
import { ActionTypes } from '../flux/actionTypes';

const ESTADO_INICIAL = {
    registos: [],        // RegistoAtividade do utilizador, do mais recente para o mais antigo
    selecionada: null,   // RegistoAtividade aberta no ecrã de detalhe
    aCarregar: false,    // true enquanto lê o histórico
    erro: null,          // erro ao ler o histórico
    aGuardar: false,     // true enquanto grava a atividade que acabou de terminar
    guardada: false,     // true depois de a atividade ficar gravada
    erroGuardar: null,   // erro ao gravar a atividade
};

// Guarda o histórico de atividades e o estado da gravação da última atividade
class HistoricoStore extends Store {
    constructor() {
        super(ESTADO_INICIAL);
    }

    tratar(action) {
        const e = this.estado;
        switch (action.tipo) {
            case ActionTypes.ATIVIDADE_INICIADA:
                this.estado = { ...e, aGuardar: false, guardada: false, erroGuardar: null };
                break;
            case ActionTypes.HISTORICO_PEDIDO:
                this.estado = { ...e, aCarregar: true, erro: null };
                break;
            case ActionTypes.HISTORICO_CARREGADO:
                this.estado = { ...e, aCarregar: false, registos: action.registos };
                break;
            case ActionTypes.HISTORICO_ERRO:
                this.estado = { ...e, aCarregar: false, erro: action.mensagem };
                break;
            case ActionTypes.ATIVIDADE_GUARDAR_PEDIDO:
                this.estado = { ...e, aGuardar: true, guardada: false, erroGuardar: null };
                break;
            case ActionTypes.ATIVIDADE_GUARDADA:
                this.estado = {
                    ...e,
                    aGuardar: false,
                    guardada: true,
                    registos: [action.registo, ...e.registos.filter((r) => r.id !== action.registo.id)],
                };
                break;
            case ActionTypes.ATIVIDADE_GUARDAR_ERRO:
                this.estado = { ...e, aGuardar: false, erroGuardar: action.mensagem };
                break;
            case ActionTypes.ATIVIDADE_ABERTA:
                this.estado = { ...e, selecionada: action.registo };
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

export default new HistoricoStore();
