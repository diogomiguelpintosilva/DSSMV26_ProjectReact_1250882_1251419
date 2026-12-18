import { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import useStore from '../flux/useStore';
import RotasStore from '../stores/RotasStore';
import DialogoNomeRota from '../componentes/DialogoNomeRota';
import { voltar, navegar } from '../actions/navActions';
import { Ecras } from '../stores/NavStore';
import {
    carregarRotas,
    escolherRota,
    escolherModoLivre,
    renomearRota,
    apagarRota,
} from '../actions/rotasActions';

// Ecrã para escolher a rota da atividade
export default function EscolherRotaEcra() {
    const { criadas, rotaEscolhida, aCarregar, erro } = useStore(RotasStore);
    const [aRenomear, setARenomear] = useState(null); // rota a renomear (ou null)

    // Ao entrar vai buscar as rotas do utilizador.
    useEffect(() => {
        carregarRotas();
    }, []);

    function confirmarApagar(rota) {
        Alert.alert('Apagar rota', 'Apagar "' + rota.nome + '"?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Apagar', style: 'destructive', onPress: () => apagarRota(rota.id) },
        ]);
    }

    function linhaRota(rota, editavel) {
        const escolhida = rotaEscolhida && rotaEscolhida.id === rota.id;
        return (
            <View key={rota.id} style={[estilos.linha, escolhida && estilos.escolhida]}>
                <Pressable style={estilos.nome} onPress={() => escolherRota(rota)}>
                    <Text style={estilos.textoNome}>{rota.nome}</Text>
                </Pressable>
                {editavel ? (
                    <View style={estilos.acoes}>
                        <Pressable onPress={() => setARenomear(rota)}>
                            <Text style={estilos.acao}>Renomear</Text>
                        </Pressable>
                        <Pressable onPress={() => confirmarApagar(rota)}>
                            <Text style={[estilos.acao, estilos.perigo]}>Apagar</Text>
                        </Pressable>
                    </View>
                ) : null}
            </View>
        );
    }

    return (
        <View style={estilos.ecra}>
            <ScrollView contentContainerStyle={estilos.conteudo}>
                <Text style={estilos.titulo}>Escolher rota</Text>

                <Pressable
                    style={[
                        estilos.linha,
                        rotaEscolhida && rotaEscolhida.id === 'livre' && estilos.escolhida,
                    ]}
                    onPress={escolherModoLivre}
                >
                    <Text style={estilos.textoNome}>Modo livre (sem rota)</Text>
                </Pressable>

                <Text style={estilos.seccao}>As minhas rotas</Text>
                {aCarregar ? <ActivityIndicator /> : null}
                {!aCarregar && criadas.length === 0 ? (
                    <Text style={estilos.vazio}>Ainda não criou nenhuma rota.</Text>
                ) : null}
                {criadas.map((r) => linhaRota(r, true))}

                {erro ? <Text style={estilos.erro}>{erro}</Text> : null}
            </ScrollView>

            <View style={estilos.rodape}>
                <Text style={estilos.escolha}>
                    {rotaEscolhida ? 'Escolhida: ' + rotaEscolhida.nome : 'Nenhuma rota escolhida'}
                </Text>
                <Pressable
                    style={[estilos.botaoIniciar, !rotaEscolhida && estilos.botaoInativo]}
                    disabled={!rotaEscolhida}
                    onPress={() => navegar(Ecras.ATIVIDADE)}
                >
                    <Text style={estilos.textoIniciar}>Iniciar</Text>
                </Pressable>
                <Pressable onPress={voltar}>
                    <Text style={estilos.voltar}>Voltar ao menu</Text>
                </Pressable>
            </View>

            <DialogoNomeRota
                visivel={aRenomear !== null}
                titulo="Renomear rota"
                nomeInicial={aRenomear ? aRenomear.nome : ''}
                aoConfirmar={(nome) => {
                    renomearRota(aRenomear.id, nome);
                    setARenomear(null);
                }}
                aoCancelar={() => setARenomear(null)}
            />
        </View>
    );
}

const estilos = StyleSheet.create({
    ecra: { flex: 1, backgroundColor: '#fff' },
    conteudo: { padding: 24, paddingTop: 60 },
    titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
    seccao: { fontSize: 16, fontWeight: 'bold', marginTop: 20, marginBottom: 8 },
    linha: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
    },
    escolhida: { borderColor: '#1F3A5F', backgroundColor: '#E8EEF6' },
    nome: { flex: 1 },
    textoNome: { fontSize: 16 },
    acoes: { flexDirection: 'row' },
    acao: { color: '#1F3A5F', marginLeft: 12, fontSize: 14 },
    perigo: { color: '#c00' },
    vazio: { color: '#666' },
    erro: { color: '#c00', marginTop: 12 },
    rodape: { padding: 16, paddingBottom: 32, borderTopWidth: 1, borderTopColor: '#ddd' },
    escolha: { fontSize: 15, marginBottom: 8 },
    voltar: { color: '#1F3A5F', fontSize: 16 },
    botaoIniciar: { backgroundColor: '#1F3A5F', borderRadius: 8, padding: 12, alignItems: 'center', marginBottom: 12 },
    botaoInativo: { opacity: 0.4 },
    textoIniciar: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
