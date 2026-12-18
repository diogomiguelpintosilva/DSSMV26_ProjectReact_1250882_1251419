import { View, Text, Image, Pressable, ScrollView, StyleSheet } from 'react-native';
import MapView, { Polyline } from 'react-native-maps';
import useStore from '../flux/useStore';
import HistoricoStore from '../stores/HistoricoStore';
import ReprodutorResumo from '../componentes/ReprodutorResumo';
import { voltar } from '../actions/navActions';
import { regiaoDe } from '../utilitarios/mapa';
import { formatarTempo, formatarVelocidade, formatarDistancia } from '../utilitarios/formatacao';

// Detalhe de uma atividade do histórico: percurso, valores, fotos e vídeo resumo,
// tudo lido do Firebase.
export default function DetalheAtividadeEcra() {
  const { selecionada: r } = useStore(HistoricoStore);
  if (!r) return null;

  const fotos = r.multimedia.filter((m) => m.tipo === 'FOTO');

  return (
    <View style={estilos.ecra}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Text style={estilos.titulo}>{r.nomeRota}</Text>
        <Text style={estilos.data}>{r.dataFormatada()}</Text>

        <MapView style={estilos.mapa} initialRegion={regiaoDe(r.percurso)} scrollEnabled={false} zoomEnabled={false}>
          {r.percurso.length >= 2 && (
            <Polyline coordinates={r.percurso} strokeWidth={5} strokeColor="#E53935" />
          )}
        </MapView>

        <View style={estilos.valores}>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarTempo(r.tempoMs)}</Text>
            <Text style={estilos.legenda}>Tempo</Text>
          </View>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarVelocidade(r.velocidadeMediaKmh)}</Text>
            <Text style={estilos.legenda}>Média</Text>
          </View>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarDistancia(r.distanciaMetros)}</Text>
            <Text style={estilos.legenda}>Distância</Text>
          </View>
        </View>
        <Text style={estilos.detalhe}>{r.numAvisos} aviso(s) de desvio</Text>

        <Text style={estilos.seccao}>Fotos</Text>
        {fotos.length === 0 ? <Text style={estilos.vazio}>Sem fotos.</Text> : null}
        <View style={estilos.fotos}>
          {fotos.map((f) => (
            <Image key={f.instante} style={estilos.foto} source={{ uri: f.caminho }} />
          ))}
        </View>

        <Text style={estilos.seccao}>Vídeo resumo</Text>
        <ReprodutorResumo entradas={r.multimedia} />
      </ScrollView>
      <View style={estilos.rodape}>
        <Pressable onPress={voltar}>
          <Text style={estilos.voltar}>Voltar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1, backgroundColor: '#fff' },
  conteudo: { padding: 24, paddingTop: 60 },
  titulo: { fontSize: 24, fontWeight: 'bold' },
  data: { color: '#555', marginBottom: 16 },
  mapa: { height: 200, borderRadius: 8, marginBottom: 16 },
  valores: { flexDirection: 'row', justifyContent: 'space-between' },
  valor: { alignItems: 'center', flex: 1 },
  numero: { fontSize: 20, fontWeight: 'bold' },
  legenda: { fontSize: 12, color: '#555' },
  detalhe: { color: '#555', marginTop: 12 },
  seccao: { fontSize: 16, fontWeight: 'bold', marginTop: 20, marginBottom: 8 },
  vazio: { color: '#666' },
  fotos: { flexDirection: 'row', flexWrap: 'wrap' },
  foto: { width: 100, height: 100, borderRadius: 6, marginRight: 8, marginBottom: 8, backgroundColor: '#ddd' },
  rodape: { padding: 16, paddingBottom: 32, borderTopWidth: 1, borderTopColor: '#ddd' },
  voltar: { color: '#1F3A5F', fontSize: 16 },
});
