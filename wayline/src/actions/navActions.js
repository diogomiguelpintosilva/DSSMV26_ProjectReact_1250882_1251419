import { dispatcher } from '../flux/dispatcher';
import { ActionTypes } from '../flux/actionTypes';

// Actions de navegação entre ecrãs

// Vai para o ecrã indicado
export function navegar(ecra) {
    dispatcher.dispatch({ tipo: ActionTypes.NAVEGAR, ecra });
}

// Volta ao ecrã anterior.
export function voltar() {
    dispatcher.dispatch({ tipo: ActionTypes.VOLTAR });
}

// Volta direto ao menu, esquecendo os ecrãs pelo meio.
export function irParaMenu() {
    dispatcher.dispatch({ tipo: ActionTypes.IR_PARA_MENU });
}
