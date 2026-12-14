import { URL_FIRESTORE } from '../config';


// Acesso ao Firestore pela API REST

function erroHttp(codigo) {
    const e = new Error('O servidor devolveu o erro ' + codigo + '.');
    e.codigo = codigo;
    return e;
}

// Endereço da coleção do utilizador.
function enderecoColecao(uid, colecao) {
    return URL_FIRESTORE + '/utilizadores/' + uid + '/' + colecao;
}

// Faz o pedido com o token do utilizador. O corpo (se houver) segue em JSON.
async function pedir(metodo, url, idToken, corpo) {
    const cabecalhos = { Authorization: 'Bearer ' + idToken };
    if (corpo) cabecalhos['Content-Type'] = 'application/json';
    try {
        return await fetch(url, {
            method: metodo,
            headers: cabecalhos,
            body: corpo ? JSON.stringify(corpo) : undefined,
        });
    } catch (e) {
        throw new Error('Sem ligação à internet ou servidor indisponível.');
    }
}

// Create: cria o documento. Se já existir (409), não faz nada.
export async function guardar(idToken, uid, colecao, docId, objeto, ordem) {
    const corpo = {
        fields: {
            json: { stringValue: JSON.stringify(objeto) },
            ordem: { integerValue: String(ordem) },
        },
    };
    const url = enderecoColecao(uid, colecao) + '?documentId=' + encodeURIComponent(docId);
    const resposta = await pedir('POST', url, idToken, corpo);
    if (!resposta.ok && resposta.status !== 409) throw erroHttp(resposta.status);
}

// Read: devolve os objetos da coleção, do mais antigo para o mais recente (até 300).
export async function listar(idToken, uid, colecao) {
    const resposta = await pedir('GET', enderecoColecao(uid, colecao) + '?pageSize=300', idToken);
    if (!resposta.ok) throw erroHttp(resposta.status);
    const dados = await resposta.json();
    const documentos = dados.documents || []; // coleção vazia: o Firestore nem envia a chave
    const lidos = [];
    for (const doc of documentos) {
        const campos = doc.fields;
        if (!campos || !campos.json) continue;
        try {
            lidos.push({
                objeto: JSON.parse(campos.json.stringValue),
                ordem: campos.ordem ? Number(campos.ordem.integerValue) : 0,
            });
        } catch (e) {
            // documento inválido: ignora
        }
    }
    lidos.sort((a, b) => a.ordem - b.ordem);
    return lidos.map((l) => l.objeto);
}

// Update: substitui o JSON de um documento (o resto do documento fica igual).
export async function atualizar(idToken, uid, colecao, docId, objeto) {
    const corpo = { fields: { json: { stringValue: JSON.stringify(objeto) } } };
    const url =
        enderecoColecao(uid, colecao) +
        '/' +
        encodeURIComponent(docId) +
        '?updateMask.fieldPaths=json';
    const resposta = await pedir('PATCH', url, idToken, corpo);
    if (!resposta.ok) throw erroHttp(resposta.status);
}

// Delete: apaga o documento (se já não existir, não faz nada).
export async function apagar(idToken, uid, colecao, docId) {
    const url = enderecoColecao(uid, colecao) + '/' + encodeURIComponent(docId);
    const resposta = await pedir('DELETE', url, idToken);
    if (!resposta.ok && resposta.status !== 404) throw erroHttp(resposta.status);
}
