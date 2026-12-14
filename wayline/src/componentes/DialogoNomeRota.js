import { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';


// Caixa para escrever o nome de uma rota (usada ao guardar e ao renomear).

export default function DialogoNomeRota({ visivel, titulo, nomeInicial = '', aoConfirmar, aoCancelar }) {
    const [nome, setNome] = useState(nomeInicial);

    // Sempre que a caixa abre, começa com o nome inicial.
    useEffect(() => {
        if (visivel) setNome(nomeInicial);
    }, [visivel, nomeInicial]);

    return (
        <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoCancelar}>
            <View style={estilos.fundo}>
                <View style={estilos.caixa}>
                    <Text style={estilos.titulo}>{titulo}</Text>
                    <TextInput
                        style={estilos.campo}
                        placeholder="Nome da rota"
                        value={nome}
                        onChangeText={setNome}
                        autoFocus
                    />
                    <View style={estilos.botoes}>
                        <Pressable style={estilos.botao} onPress={aoCancelar}>
                            <Text style={estilos.textoSecundario}>Cancelar</Text>
                        </Pressable>
                        <Pressable style={estilos.botao} onPress={() => aoConfirmar(nome)}>
                            <Text style={estilos.textoPrincipal}>Guardar</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const estilos = StyleSheet.create({
    fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
    caixa: { backgroundColor: '#fff', borderRadius: 12, padding: 20 },
    titulo: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
    campo: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 12, fontSize: 16 },
    botoes: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
    botao: { paddingVertical: 8, paddingHorizontal: 16 },
    textoPrincipal: { color: '#1F3A5F', fontSize: 16, fontWeight: 'bold' },
    textoSecundario: { color: '#555', fontSize: 16 },
});
