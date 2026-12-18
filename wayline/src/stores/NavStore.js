import Store from '../flux/Store';
import { ActionTypes } from '../flux/actionTypes';


// Nomes dos ecrãs (depois do login).
export const Ecras = {
    MENU: 'MENU',
    PLANEAR_ROTA: 'PLANEAR_ROTA',
    ESCOLHER_ROTA: 'ESCOLHER_ROTA',
    ATIVIDADE: 'ATIVIDADE',
    RESUMO: 'RESUMO',
    HISTORICO: 'HISTORICO',
    DETALHE: 'DETALHE',
};


// O estado tem a pilha de ecrãs visitados e o ecrã atual (o último da pilha).
function estadoCom(pilha) {
    return { pilha, ecra: pilha[pilha.length - 1] };
}


// Guarda qual é o ecrã a mostrar.
class NavStore extends Store {
    constructor() {
        super(estadoCom([Ecras.MENU]));
    }

    tratar(action) {
        switch (action.tipo) {
            case ActionTypes.NAVEGAR:
                this.estado = estadoCom([...this.estado.pilha, action.ecra]);
                break;
            case ActionTypes.VOLTAR:
                if (this.estado.pilha.length <= 1) return; // já está no primeiro ecrã
                this.estado = estadoCom(this.estado.pilha.slice(0, -1));
                break;
            case ActionTypes.IR_PARA_MENU:
                this.estado = estadoCom([Ecras.MENU]);
                break;
            case ActionTypes.LOGOUT:
                this.estado = estadoCom([Ecras.MENU]);
                break;
            default:
                return;
        }
        this.emitirMudanca();
    }
}

export default new NavStore();
