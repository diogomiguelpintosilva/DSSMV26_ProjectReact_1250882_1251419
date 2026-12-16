import { URL_STORAGE } from '../config';

// Acesso ao Firebase Storage pela API REST (fotos e vídeos das atividades)

function erroHttp(codigo) {
    const e = new Error('O servidor devolveu o erro ' + codigo + '.');
    e.codigo = codigo;
    return e;
}


export async function enviar(idToken, caminho, uriLocal, tipoMime) {
    let corpo;
    try {
        const ficheiro = await fetch(uriLocal);
        corpo = await ficheiro.blob();
    } catch (e) {
        throw new Error('Não foi possível ler o ficheiro do telemóvel.');
    }

    const url = URL_STORAGE + '/o?name=' + encodeURIComponent(caminho);
    let resposta;
    try {
        resposta = await fetch(url, {
            method: 'POST',
            headers: { Authorization: 'Firebase ' + idToken, 'Content-Type': tipoMime },
            body: corpo,
        });
    } catch (e) {
        throw new Error('Sem ligação à internet ou servidor indisponível.');
    }
    if (!resposta.ok) throw erroHttp(resposta.status);

    // A resposta traz um "token de download", que permite ler o ficheiro sem mais credenciais
    const dados = await resposta.json();
    const token = dados.downloadTokens ? '&token=' + dados.downloadTokens.split(',')[0] : '';
    return URL_STORAGE + '/o/' + encodeURIComponent(caminho) + '?alt=media' + token;
}
