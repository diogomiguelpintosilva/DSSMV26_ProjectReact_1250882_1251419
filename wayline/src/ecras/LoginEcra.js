import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import useStore from '../flux/useStore';
import AuthStore from '../stores/AuthStore';
import { login, registar } from '../actions/authActions';

// Ecrã de login e de criação de conta (UC0 e UC12).
// Só mostra o estado da AuthStore e chama actions; não faz pedidos nem guarda a sessão.
export default function LoginEcra() {
  const { erro, aCarregar } = useStore(AuthStore);
  // O que o utilizador está a escrever é estado só deste ecrã.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={estilos.ecra}>
      <Text style={estilos.titulo}>WayLine</Text>

      <TextInput
        style={estilos.campo}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />
      <TextInput
        style={estilos.campo}
        placeholder="Palavra-passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      {aCarregar ? (
        <ActivityIndicator style={estilos.espaco} />
      ) : (
        <View style={estilos.espaco}>
          <Pressable style={estilos.botao} onPress={() => login(email, password)}>
            <Text style={estilos.textoBotao}>Entrar</Text>
          </Pressable>
          <Pressable style={estilos.botaoSecundario} onPress={() => registar(email, password)}>
            <Text style={estilos.textoSecundario}>Criar conta</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  titulo: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 32 },
  campo: {
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  erro: { color: '#c00', marginBottom: 8 },
  espaco: { marginTop: 8 },
  botao: { backgroundColor: '#1F3A5F', padding: 14, borderRadius: 8, alignItems: 'center' },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  botaoSecundario: { padding: 14, alignItems: 'center' },
  textoSecundario: { color: '#1F3A5F', fontSize: 16 },
});
