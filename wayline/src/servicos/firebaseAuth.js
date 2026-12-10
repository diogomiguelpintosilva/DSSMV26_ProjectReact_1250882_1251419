import { URL_LOGIN, URL_REGISTAR, URL_RENOVAR_TOKEN } from '../config';


// Pedidos ao Firebase Authentication (API REST): login, criar conta e renovar o token.

// Cada função devolve os dados da sessão ou lança um Error com mensagem.

// Envia um pedido POST e devolve { codigo, corpo }.
// Se não houver internet, lança o erro com a mensagem para o utilizador.
    async function enviarPedido(url, cabecalhos, corpo) {
    let resposta;
    try {
        resposta = await fetch(url, { method: 'POST', headers: cabecalhos, body: corpo
        });
    } catch (e) {
        throw new Error('Sem ligação à internet ou servidor indisponível.');
    }
    let json = null;
    try {
        json = await resposta.json();
    } catch (e) {
// a resposta não veio em JSON
    }
    return { ok: resposta.ok, json };
}


// O Firebase devolve os erros em inglês; converte o código para português.
function traduzirErro(json, mensagemGenerica) {
    const codigo = (json && json.error && json.error.message) || '';
    if (
        codigo.includes('INVALID_LOGIN_CREDENTIALS') ||
        codigo.includes('INVALID_PASSWORD') ||
        codigo.includes('EMAIL_NOT_FOUND')
    ) {
        return 'Email ou palavra-passe incorretos.';
    }
    if (codigo.includes('EMAIL_EXISTS')) return 'Já existe uma conta com este email.';
    if (codigo.includes('WEAK_PASSWORD')) return 'A palavra-passe tem de ter pelo menos 6 caracteres.';
    if (codigo.includes('INVALID_EMAIL')) return 'Email inválido.';
    if (codigo.includes('USER_DISABLED')) return 'Conta desativada.';
    if (codigo.includes('OPERATION_NOT_ALLOWED')) {
        return 'O registo por email e palavra-passe não está ativo no Firebase.';
    }
    if (codigo.includes('TOO_MANY_ATTEMPTS_TRY_LATER')) {
        return 'Demasiadas tentativas. Tente outra vez daqui a alguns minutos.';
    }
    if (codigo.includes('API key not valid') || codigo.includes('API_KEY')) {
        return 'Chave da API do Firebase inválida (ver config.js).';
    }
    return mensagemGenerica;
}


// Login e registo têm o mesmo pedido e a mesma resposta.
async function pedirSessao(url, email, password, mensagemGenerica) {
    const { ok, json } = await enviarPedido(
        url,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ email, password, returnSecureToken: true })
    );
    if (!ok) throw new Error(traduzirErro(json, mensagemGenerica));
    if (!json || !json.idToken) throw new Error('Resposta inválida do servidor.');
    return {
        uid: json.localId,
        email: json.email,
        idToken: json.idToken,
        refreshToken: json.refreshToken,
    };
}


// Entra numa conta que já existe.
export function login(email, password) {
    return pedirSessao(URL_LOGIN, email, password, 'Não foi possível iniciar sessão.');
}


// Cria uma conta nova. Se correr bem, já fica com a sessão iniciada.
export function registar(email, password) {
    return pedirSessao(URL_REGISTAR, email, password, 'Não foi possível criar a conta.');
}


// Pede um token novo com o refresh token (usado quando o token expira).
// Devolve { idToken, refreshToken }.
export async function renovarToken(refreshToken) {
    const { ok, json } = await enviarPedido(
        URL_RENOVAR_TOKEN,
        { 'Content-Type': 'application/x-www-form-urlencoded' },
        'grant_type=refresh_token&refresh_token=' + encodeURIComponent(refreshToken)
    );
    if (!ok || !json || !json.id_token) {
        throw new Error('Não foi possível renovar a sessão.');
    }
    return {
        idToken: json.id_token,
        refreshToken: json.refresh_token || refreshToken,
    };
}