import { dispatcher } from '../flux/dispatcher';
import { ActionTypes } from '../flux/actionTypes';
import * as firebaseAuth from '../servicos/firebaseAuth';


// Actions do login, do registo e do fim de sessão


// Valida os campos e executa o pedido indicado (login ou registar).
async function iniciarSessao(pedido, email, password) {
    if (!email.trim() || !password) {
        dispatcher.dispatch({
            tipo: ActionTypes.LOGIN_ERRO,
            mensagem: 'Preencha o email e a palavra-passe.',
        });
        return;
    }
    dispatcher.dispatch({ tipo: ActionTypes.LOGIN_PEDIDO });
    try {
        const sessao = await pedido(email.trim(), password);
        dispatcher.dispatch({ tipo: ActionTypes.LOGIN_SUCESSO, sessao });
    } catch (e) {
        dispatcher.dispatch({ tipo: ActionTypes.LOGIN_ERRO, mensagem: e.message });
    }
}


// Entra numa conta que já existe.
export function login(email, password) {
    return iniciarSessao(firebaseAuth.login, email, password);
}


// Cria uma conta nova; se correr bem, a sessão fica iniciada.
export function registar(email, password) {
    return iniciarSessao(firebaseAuth.registar, email, password);
}


// Termina a sessão.
export function logout() {
    dispatcher.dispatch({ tipo: ActionTypes.LOGOUT });
}
