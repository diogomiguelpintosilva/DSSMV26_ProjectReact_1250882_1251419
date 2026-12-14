import Store from '../flux/Store';
import { ActionTypes } from '../flux/actionTypes';
import Utilizador from '../modelo/Utilizador';

const ESTADO_INICIAL = {
    utilizador: null,    // Utilizador com sessão iniciada (null = ninguém)
    idToken: null,       // token usado nos pedidos ao Firestore
    refreshToken: null,  // serve para pedir um token novo quando expira
    erro: null,          // mensagem a mostrar no ecrã de login
    aCarregar: false,    // true enquanto espera pela resposta do Firebase
};

// Guarda quem tem a sessão iniciada e o estado do login.
class AuthStore extends Store {
    constructor() {
        super(ESTADO_INICIAL);
    }

    tratar(action) {
        switch (action.tipo) {
            case ActionTypes.LOGIN_PEDIDO:
                this.estado = { ...this.estado, aCarregar: true, erro: null };
                break;
            case ActionTypes.LOGIN_SUCESSO: {
                const { sessao } = action;
                this.estado = {
                    utilizador: new Utilizador(sessao.email, sessao.uid),
                    idToken: sessao.idToken,
                    refreshToken: sessao.refreshToken,
                    erro: null,
                    aCarregar: false,
                };
                break;
            }
            case ActionTypes.LOGIN_ERRO:
                this.estado = { ...this.estado, aCarregar: false, erro: action.mensagem };
                break;
            case ActionTypes.TOKEN_RENOVADO:
                this.estado = {
                    ...this.estado,
                    idToken: action.idToken,
                    refreshToken: action.refreshToken,
                };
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

// Uma só instância, partilhada por todos os ecrãs.
export default new AuthStore();
