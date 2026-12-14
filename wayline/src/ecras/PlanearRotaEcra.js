import { useState, useEffect } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import useStore from '../flux/useStore';
import RotasStore from '../stores/RotasStore';
import DialogoNomeRota from '../componentes/DialogoNomeRota';
import { voltar } from '../actions/navActions';
import {
    adicionarPonto,
    desfazerPonto,
    limparPlaneamento,
    guardarRotaPlaneada,
} from '../actions/rotasActions';


// Região inicial do mapa: centro do Porto.
const REGIAO_INICIAL = {
    latitude: 41.1496,
    longitude: -8.6109,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
};

// Ecrã para planear uma rota
export default function PlanearRotaEcra() {
    const { planeamento, erro } = useStore(RotasStore);
    const { pontos, percurso, aCalcular } = planeamento;
    const [aGuardar, setAGuardar] = useState(false); // caixa do nome aberta?

    // Ao entrar começa com o mapa limpo.
    useEffect(() => {
        limparPlaneamento();
    }, []);

    const podeGuardar = percurso.length >= 2;
    const mensagem = erro || planeamento.erro;

    return (
        <View style={estilos.ecra}>
            <MapView
                style={estilos.mapa}
                initialRegion={REGIAO_INICIAL}
                onPress={(evento) => adicionarPonto(evento.nativeEvent.coordinate)}
            >
                {pontos.map((p, i) => (
                    <Marker key={i} coordinate={p} />
                ))}
                {percurso.length >= 2 && (
                    <Polyline coordinates={percurso} strokeWidth={4} strokeColor="#1F3A5F" />
                )}
            </MapView>

            <View style={estilos.painel}>
                <Text style={estilos.info}>
                    {pontos.length === 0
                        ? 'Toque no mapa para marcar os pontos da rota.'
                        : pontos.length + ' ponto(s) marcado(s)'}
                </Text>
                {aCalcular ? <ActivityIndicator /> : null}
                {mensagem ? <Text style={estilos.erro}>{mensagem}</Text> : null}

                <View style={estilos.linha}>
                    <Pressable style={estilos.botaoSecundario} onPress={desfazerPonto}>
                        <Text style={estilos.textoSecundario}>Desfazer</Text>
                    </Pressable>
                    <Pressable style={estilos.botaoSecundario} onPress={limparPlaneamento}>
                        <Text style={estilos.textoSecundario}>Limpar</Text>
                    </Pressable>
                    <Pressable
                        style={[estilos.botao, !podeGuardar && estilos.desativado]}
                        disabled={!podeGuardar}
                        onPress={() => setAGuardar(true)}
                    >
                        <Text style={estilos.textoBotao}>Guardar</Text>
                    </Pressable>
                </View>
                <Pressable style={estilos.voltar} onPress={voltar}>
                    <Text style={estilos.textoSecundario}>Voltar ao menu</Text>
                </Pressable>
            </View>

            <DialogoNomeRota
                visivel={aGuardar}
                titulo="Guardar rota"
                aoConfirmar={(nome) => {
                    setAGuardar(false);
                    guardarRotaPlaneada(nome);
                }}
                aoCancelar={() => setAGuardar(false)}
            />
        </View>
    );
}

const estilos = StyleSheet.create({
    ecra: { flex: 1, backgroundColor: '#fff' },
    mapa: { flex: 1 },
    painel: { padding: 16, paddingBottom: 32 },
    info: { fontSize: 15, marginBottom: 8 },
    erro: { color: '#c00', marginBottom: 8 },
    linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
    botao: { backgroundColor: '#1F3A5F', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
    desativado: { opacity: 0.4 },
    textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    botaoSecundario: { paddingVertical: 12, paddingHorizontal: 12 },
    textoSecundario: { color: '#1F3A5F', fontSize: 16 },
    voltar: { alignItems: 'center', marginTop: 8 },
});
