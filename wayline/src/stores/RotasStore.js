import Store from '../flux/Store';
import { ActionTypes } from '../flux/actionTypes';
import { obterPredefinidas } from '../dados/catalogoRotas';


// O planeamento é a rota que está a ser desenhada no mapa.
const PLANEAMENTO_VAZIO = {
    pontos: [],
    percurso: [],
    aCalcular: false,
    erro: null,
};

const ESTADO_INICIAL = {
    predefinidas: obterPredefinidas(),
    criadas: [],
    rotaEscolhida: null,
    aCarregar: false,
    erro: null,
    planeamento: PLANEAMENTO_VAZIO,
};


// Guarda as rotas, a rota escolhida e o planeamento no mapa.
class RotasStore extends Store {
    constructor() {
        super(ESTADO_INICIAL);
    }

    tratar(action) {
        const e = this.estado;
        switch (action.tipo) {
            case ActionTypes.ROTAS_PEDIDO:
                this.estado = { ...e, aCarregar: true, erro: null };
                break;
            case ActionTypes.ROTAS_CARREGADAS:
                this.estado = { ...e, criadas: action.rotas, aCarregar: false, erro: null };
                break;
            case ActionTypes.ROTAS_ERRO:
                this.estado = { ...e, aCarregar: false, erro: action.mensagem };
                break;
            case ActionTypes.ROTA_GUARDADA:
                this.estado = {
                    ...e,
                    criadas: [...e.criadas, action.rota],
                    erro: null,
                    planeamento: PLANEAMENTO_VAZIO,
                };
                break;
            case ActionTypes.ROTA_RENOMEADA:
                this.estado = {
                    ...e,
                    criadas: e.criadas.map((r) => (r.id === action.rota.id ? action.rota : r)),
                    rotaEscolhida:
                        e.rotaEscolhida && e.rotaEscolhida.id === action.rota.id ? action.rota : e.rotaEscolhida,
                    erro: null,
                };
                break;
            case ActionTypes.ROTA_APAGADA:
                this.estado = {
                    ...e,
                    criadas: e.criadas.filter((r) => r.id !== action.id),
                    rotaEscolhida: e.rotaEscolhida && e.rotaEscolhida.id === action.id ? null : e.rotaEscolhida,
                    erro: null,
                };
                break;
            case ActionTypes.ROTA_ESCOLHIDA:
                this.estado = { ...e, rotaEscolhida: action.rota };
                break;

            // ----- planeamento no mapa -----
            case ActionTypes.PLANEAMENTO_LIMPO:
                this.estado = { ...e, erro: null, planeamento: PLANEAMENTO_VAZIO };
                break;
            case ActionTypes.PONTO_ADICIONADO:
                this.estado = {
                    ...e,
                    planeamento: {
                        pontos: [...e.planeamento.pontos, action.ponto],
                        percurso: [],
                        aCalcular: false,
                        erro: null,
                    },
                };
                break;
            case ActionTypes.PONTO_DESFEITO:
                this.estado = {
                    ...e,
                    planeamento: {
                        pontos: e.planeamento.pontos.slice(0, -1),
                        percurso: [],
                        aCalcular: false,
                        erro: null,
                    },
                };
                break;
            case ActionTypes.PERCURSO_PEDIDO:
                this.estado = { ...e, planeamento: { ...e.planeamento, aCalcular: true, erro: null } };
                break;
            case ActionTypes.PERCURSO_CALCULADO:
                // resposta de um pedido antigo (os pontos entretanto mudaram): ignora
                if (action.pontos !== e.planeamento.pontos) return;
                this.estado = {
                    ...e,
                    planeamento: { ...e.planeamento, percurso: action.percurso, aCalcular: false },
                };
                break;
            case ActionTypes.PERCURSO_ERRO:
                if (action.pontos !== e.planeamento.pontos) return;
                this.estado = {
                    ...e,
                    planeamento: { ...e.planeamento, aCalcular: false, erro: action.mensagem },
                };
                break;

            case ActionTypes.LOGOUT:
                this.estado = ESTADO_INICIAL;
                break;
            default:
                return;
        }
        this.emitirMudanca();
    }
}

export default new RotasStore();
