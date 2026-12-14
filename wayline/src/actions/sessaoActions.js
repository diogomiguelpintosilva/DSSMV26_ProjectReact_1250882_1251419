import { dispatcher } from '../flux/dispatcher';
import { ActionTypes } from '../flux/actionTypes';
import AuthStore from '../stores/AuthStore';
import { renovarToken } from '../servicos/firebaseAuth';

const SESSAO_EXPIRADA = 'A sessão expirou. Inicie sessão outra vez.';

// Termina a sessão e deixa no ecrã de login o motivo.
function terminarPorExpirar() {
    dispatcher.dispatch({ tipo: ActionTypes.LOGOUT });
    dispatcher.dispatch({ tipo: ActionTypes.LOGIN_ERRO, mensagem: SESSAO_EXPIRADA });
    return new Error(SESSAO_EXPIRADA);
}


// Executa um pedido ao Firestore com o token da sessão
// Se o servidor responder 401 (token expirado), renova o token uma vez e repete o pedido.
// Se a renovação falhar, ou o segundo pedido voltar a dar 401, volta ao login.
export async function comSessao(pedido) {
    const { utilizador, idToken, refreshToken } = AuthStore.getState();
    if (!utilizador) {
        throw new Error(SESSAO_EXPIRADA);
    }
    const uid = utilizador.uid;

    try {
        return await pedido(idToken, uid);
    } catch (e) {
        if (e.codigo !== 401) throw e; // outro erro: segue para quem chamou
    }

    let novos;
    try {
        novos = await renovarToken(refreshToken);
    } catch (e) {
        throw terminarPorExpirar();
    }
    dispatcher.dispatch({
        tipo: ActionTypes.TOKEN_RENOVADO,
        idToken: novos.idToken,
        refreshToken: novos.refreshToken,
    });

    try {
        return await pedido(novos.idToken, uid);
    } catch (e) {
        if (e.codigo === 401) throw terminarPorExpirar();
        throw e;
    }
}
