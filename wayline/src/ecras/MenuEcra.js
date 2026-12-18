import { View, Text, Pressable, StyleSheet } from 'react-native';
import useStore from '../flux/useStore';
import AuthStore from '../stores/AuthStore';
import { Ecras } from '../stores/NavStore';
import { logout } from '../actions/authActions';
import { navegar } from '../actions/navActions';

// Menu principal: é daqui que se vai para os outros ecrãs.
export default function MenuEcra() {
  const { utilizador } = useStore(AuthStore);

  return (
    <View style={estilos.ecra}>
      <Text style={estilos.titulo}>WayLine</Text>
      <Text style={estilos.email}>{utilizador.email}</Text>

      <Pressable style={estilos.botao} onPress={() => navegar(Ecras.ESCOLHER_ROTA)}>
        <Text style={estilos.textoBotao}>Iniciar atividade</Text>
      </Pressable>
      <Pressable style={estilos.botao} onPress={() => navegar(Ecras.PLANEAR_ROTA)}>
        <Text style={estilos.textoBotao}>Planear rota</Text>
      </Pressable>
      <Pressable style={estilos.botao} onPress={() => navegar(Ecras.HISTORICO)}>
        <Text style={estilos.textoBotao}>Histórico</Text>
      </Pressable>
      <Pressable style={estilos.sair} onPress={logout}>
        <Text style={estilos.textoSair}>Terminar sessão</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  titulo: { fontSize: 32, fontWeight: 'bold', textAlign: 'center' },
  email: { fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 32 },
  botao: { backgroundColor: '#1F3A5F', padding: 16, borderRadius: 8, alignItems: 'center', marginBottom: 12 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  sair: { padding: 16, alignItems: 'center', marginTop: 12 },
  textoSair: { color: '#1F3A5F', fontSize: 16 },
});
