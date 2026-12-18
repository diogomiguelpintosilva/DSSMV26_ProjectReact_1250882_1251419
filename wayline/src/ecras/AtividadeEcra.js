import { useEffect, useState } from 'react';
import { View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import MapView, { Polyline } from 'react-native-maps';
import useStore from '../flux/useStore';
import AtividadeStore from '../stores/AtividadeStore';
import MultimediaStore from '../stores/MultimediaStore';
import { Ecras } from '../stores/NavStore';
import CapturaMultimedia from '../componentes/CapturaMultimedia';
import { voltar, navegar } from '../actions/navActions';
import {
  iniciarAtividade,
  terminarAtividade,
  fecharLembrete,
  abandonarAtividade,
} from '../actions/atividadeActions';
import { formatarTempo, formatarVelocidade, formatarDistancia } from '../utilitarios/formatacao';

// Região inicial do mapa (centro do Porto) até haver rota ou posição.
const REGIAO_INICIAL = {
  latitude: 41.1496,
  longitude: -8.6109,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

// Ecrã da atividade: mapa com a rota e o percurso feito, a telemetria
// e os botões para tirar fotos e gravar vídeos.
export default function AtividadeEcra() {
  const { rota, tempoMs, distanciaM, velocidadeKmh, percurso, foraDaRota, lembreteVisivel } =
    useStore(AtividadeStore);
  const { itens, aEnviar, erro: erroMultimedia } = useStore(MultimediaStore);
  const [captura, setCaptura] = useState(null); // null, 'FOTO' ou 'VIDEO'

  // Ao entrar começa a atividade; ao sair pára o GPS e os temporizadores.
  useEffect(() => {
    iniciarAtividade().then((comecou) => {
      if (!comecou) {
        Alert.alert('Não foi possível iniciar', AtividadeStore.getState().erro || '');
        voltar();
      }
    });
    return abandonarAtividade;
  }, []);

  function confirmarTerminar() {
    Alert.alert('Terminar atividade', 'Quer terminar a atividade?', [
      { text: 'Continuar', style: 'cancel' },
      { text: 'Terminar', style: 'destructive', onPress: terminar },
    ]);
  }

  // Termina a atividade e mostra o resumo.
  function terminar() {
    terminarAtividade();
    navegar(Ecras.RESUMO);
  }

  const pontosRota = rota ? rota.pontos : [];

  return (
    <View style={estilos.ecra}>
      <MapView
        style={estilos.mapa}
        initialRegion={REGIAO_INICIAL}
        showsUserLocation
        followsUserLocation
      >
        {pontosRota.length >= 2 && (
          <Polyline coordinates={pontosRota} strokeWidth={4} strokeColor="#1F3A5F" />
        )}
        {percurso.length >= 2 && (
          <Polyline coordinates={percurso} strokeWidth={5} strokeColor="#E53935" />
        )}
      </MapView>

      {foraDaRota ? (
        <View style={[estilos.aviso, estilos.desvio]}>
          <Text style={estilos.textoAviso}>Está fora da rota!</Text>
        </View>
      ) : null}
      {lembreteVisivel ? (
        <View style={[estilos.aviso, estilos.lembrete]}>
          <Text style={estilos.textoAviso}>Que tal tirar uma foto ou gravar um vídeo?</Text>
          <Pressable onPress={fecharLembrete}>
            <Text style={estilos.fechar}>Fechar</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={estilos.painel}>
        <View style={estilos.telemetria}>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarTempo(tempoMs)}</Text>
            <Text style={estilos.legenda}>Tempo</Text>
          </View>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarVelocidade(velocidadeKmh)}</Text>
            <Text style={estilos.legenda}>Velocidade</Text>
          </View>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarDistancia(distanciaM)}</Text>
            <Text style={estilos.legenda}>Distância</Text>
          </View>
        </View>
        <View style={estilos.capturas}>
          <Pressable style={estilos.captura} onPress={() => setCaptura('FOTO')}>
            <Text style={estilos.textoCaptura}>Foto</Text>
          </Pressable>
          <Pressable style={estilos.captura} onPress={() => setCaptura('VIDEO')}>
            <Text style={estilos.textoCaptura}>Vídeo</Text>
          </Pressable>
        </View>
        <Text style={estilos.contagem}>
          {itens.length + ' captura(s)' + (aEnviar > 0 ? ' · a enviar ' + aEnviar : '')}
        </Text>
        {erroMultimedia ? <Text style={estilos.erro}>{erroMultimedia}</Text> : null}
        <Pressable style={estilos.terminar} onPress={confirmarTerminar}>
          <Text style={estilos.textoTerminar}>Terminar atividade</Text>
        </Pressable>
      </View>

      <CapturaMultimedia visivel={captura !== null} modo={captura} aoFechar={() => setCaptura(null)} />
    </View>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1, backgroundColor: '#fff' },
  mapa: { flex: 1 },
  aviso: { position: 'absolute', left: 16, right: 16, padding: 12, borderRadius: 8 },
  desvio: { top: 60, backgroundColor: '#E53935' },
  lembrete: { top: 120, backgroundColor: '#1F3A5F', flexDirection: 'row', justifyContent: 'space-between' },
  textoAviso: { color: '#fff', fontSize: 15, fontWeight: 'bold', flexShrink: 1 },
  fechar: { color: '#fff', fontSize: 15, marginLeft: 12 },
  painel: { padding: 16, paddingBottom: 32 },
  telemetria: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  valor: { alignItems: 'center', flex: 1 },
  numero: { fontSize: 20, fontWeight: 'bold' },
  legenda: { fontSize: 12, color: '#555' },
  capturas: { flexDirection: 'row', marginBottom: 8 },
  captura: { flex: 1, borderWidth: 1, borderColor: '#1F3A5F', borderRadius: 8, padding: 12, alignItems: 'center', marginRight: 8 },
  textoCaptura: { color: '#1F3A5F', fontSize: 16, fontWeight: 'bold' },
  contagem: { color: '#555', fontSize: 13, marginBottom: 12 },
  erro: { color: '#c00', fontSize: 13, marginBottom: 8 },
  terminar: { backgroundColor: '#E53935', padding: 16, borderRadius: 8, alignItems: 'center' },
  textoTerminar: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
