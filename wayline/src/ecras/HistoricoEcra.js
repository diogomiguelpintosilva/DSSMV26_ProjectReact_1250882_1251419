import { useEffect } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import useStore from '../flux/useStore';
import HistoricoStore from '../stores/HistoricoStore';
import { voltar } from '../actions/navActions';
import { carregarHistorico, abrirAtividade } from '../actions/historicoActions';
import { formatarTempo, formatarVelocidade, formatarDistancia } from '../utilitarios/formatacao';

// Lista das atividades terminadas. Tocar numa atividade abre o detalhe.
export default function HistoricoEcra() {
  const { registos, aCarregar, erro } = useStore(HistoricoStore);

  useEffect(() => {
    carregarHistorico();
  }, []);

  return (
    <View style={estilos.ecra}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Text style={estilos.titulo}>Histórico</Text>
        {aCarregar ? <ActivityIndicator /> : null}
        {!aCarregar && !erro && registos.length === 0 ? (
          <Text style={estilos.vazio}>Ainda não terminou nenhuma atividade.</Text>
        ) : null}
        {registos.map((r) => (
          <Pressable key={r.id} style={estilos.linha} onPress={() => abrirAtividade(r)}>
            <Text style={estilos.nome}>{r.dataFormatada() + '  ' + r.nomeRota}</Text>
            <Text style={estilos.resumo}>
              {formatarDistancia(r.distanciaMetros) + ' · ' + formatarTempo(r.tempoMs) + ' · ' +
                formatarVelocidade(r.velocidadeMediaKmh)}
            </Text>
            <Text style={estilos.resumo}>
              {r.numFotos + ' foto(s) · ' + r.numVideos + ' vídeo(s) · ' + r.numAvisos + ' aviso(s)'}
            </Text>
          </Pressable>
        ))}
        {erro ? <Text style={estilos.erro}>{erro}</Text> : null}
      </ScrollView>
      <View style={estilos.rodape}>
        <Pressable onPress={voltar}>
          <Text style={estilos.voltar}>Voltar ao menu</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1, backgroundColor: '#fff' },
  conteudo: { padding: 24, paddingTop: 60 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  linha: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 8 },
  nome: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  resumo: { fontSize: 13, color: '#555' },
  vazio: { color: '#666' },
  erro: { color: '#c00', marginTop: 12 },
  rodape: { padding: 16, paddingBottom: 32, borderTopWidth: 1, borderTopColor: '#ddd' },
  voltar: { color: '#1F3A5F', fontSize: 16 },
});
