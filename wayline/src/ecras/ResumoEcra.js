import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import MapView, { Polyline } from 'react-native-maps';
import useStore from '../flux/useStore';
import AtividadeStore from '../stores/AtividadeStore';
import MultimediaStore from '../stores/MultimediaStore';
import HistoricoStore from '../stores/HistoricoStore';
import RotasStore from '../stores/RotasStore';
import { Modo } from '../modelo/Rota';
import DialogoNomeRota from '../componentes/DialogoNomeRota';
import ReprodutorResumo from '../componentes/ReprodutorResumo';
import { irParaMenu } from '../actions/navActions';
import { guardarAtividade } from '../actions/historicoActions';
import { guardarPercursoComoRota } from '../actions/rotasActions';
import { comoEntrada } from '../utilitarios/resumo';
import { regiaoDe } from '../utilitarios/mapa';
import { formatarTempo, formatarVelocidade, formatarDistancia } from '../utilitarios/formatacao';

// Ecrã que aparece quando a atividade termina: mostra os valores finais e o vídeo resumo,
// grava a atividade no histórico e, no modo livre, deixa guardar o percurso como rota.
export default function ResumoEcra() {
  const { ultimaAtividade } = useStore(AtividadeStore);
  const { itens, aEnviar } = useStore(MultimediaStore);
  const { aGuardar, guardada, erroGuardar } = useStore(HistoricoStore);
  const [aNomear, setANomear] = useState(false);
  const [rotaGuardada, setRotaGuardada] = useState(false);

  // Grava a atividade no histórico quando já não há ficheiros a ser enviados.
  useEffect(() => {
    if (ultimaAtividade && aEnviar === 0 && !aGuardar && !guardada && !erroGuardar) {
      guardarAtividade(ultimaAtividade);
    }
  }, [ultimaAtividade, aEnviar, aGuardar, guardada, erroGuardar]);

  if (!ultimaAtividade) return null;
  const a = ultimaAtividade;

  async function guardarRota(nome) {
    setANomear(false);
    const guardou = await guardarPercursoComoRota(a.percurso, nome);
    if (guardou) setRotaGuardada(true);
    else Alert.alert('Não foi possível guardar a rota', RotasStore.getState().erro || '');
  }

  let estado = 'A guardar no histórico…';
  if (aEnviar > 0) estado = 'A enviar fotos e vídeos…';
  else if (guardada) estado = 'Atividade guardada no histórico.';
  else if (erroGuardar) estado = 'Não foi possível guardar: ' + erroGuardar;
  const podeSair = guardada || !!erroGuardar;

  return (
    <View style={estilos.ecra}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Text style={estilos.titulo}>Atividade terminada</Text>

        <MapView style={estilos.mapa} initialRegion={regiaoDe(a.percurso)} scrollEnabled={false} zoomEnabled={false}>
          {a.percurso.length >= 2 && (
            <Polyline coordinates={a.percurso} strokeWidth={5} strokeColor="#E53935" />
          )}
        </MapView>

        <View style={estilos.valores}>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarTempo(a.tempoDecorrido)}</Text>
            <Text style={estilos.legenda}>Tempo</Text>
          </View>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarVelocidade(a.velocidadeMedia)}</Text>
            <Text style={estilos.legenda}>Média</Text>
          </View>
          <View style={estilos.valor}>
            <Text style={estilos.numero}>{formatarDistancia(a.distanciaTotal)}</Text>
            <Text style={estilos.legenda}>Distância</Text>
          </View>
        </View>
        <Text style={estilos.detalhe}>
          {a.avisos.length} aviso(s) de desvio · {itens.length} captura(s)
        </Text>

        <Text style={estilos.seccao}>Vídeo resumo</Text>
        <ReprodutorResumo entradas={itens.map(comoEntrada)} />

        <Text style={[estilos.estado, erroGuardar && estilos.erro]}>{estado}</Text>
        {erroGuardar ? (
          <Pressable onPress={() => guardarAtividade(a)}>
            <Text style={estilos.ligacao}>Tentar de novo</Text>
          </Pressable>
        ) : null}

        {a.rota && a.rota.modo === Modo.LIVRE ? (
          rotaGuardada ? (
            <Text style={estilos.estado}>Percurso guardado como rota.</Text>
          ) : (
            <Pressable style={estilos.secundario} onPress={() => setANomear(true)}>
              <Text style={estilos.textoSecundario}>Guardar como rota</Text>
            </Pressable>
          )
        ) : null}
      </ScrollView>

      <View style={estilos.rodape}>
        <Pressable style={[estilos.botao, !podeSair && estilos.inativo]} disabled={!podeSair} onPress={irParaMenu}>
          <Text style={estilos.textoBotao}>Voltar ao menu</Text>
        </Pressable>
      </View>

      <DialogoNomeRota
        visivel={aNomear}
        titulo="Guardar como rota"
        aoConfirmar={guardarRota}
        aoCancelar={() => setANomear(false)}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1, backgroundColor: '#fff' },
  conteudo: { padding: 24, paddingTop: 60 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  mapa: { height: 200, borderRadius: 8, marginBottom: 16 },
  valores: { flexDirection: 'row', justifyContent: 'space-between' },
  valor: { alignItems: 'center', flex: 1 },
  numero: { fontSize: 20, fontWeight: 'bold' },
  legenda: { fontSize: 12, color: '#555' },
  detalhe: { color: '#555', marginTop: 12 },
  seccao: { fontSize: 16, fontWeight: 'bold', marginTop: 20, marginBottom: 8 },
  estado: { marginTop: 16, fontSize: 15 },
  erro: { color: '#c00' },
  ligacao: { color: '#1F3A5F', fontSize: 15, marginTop: 8 },
  secundario: { borderWidth: 1, borderColor: '#1F3A5F', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 16 },
  textoSecundario: { color: '#1F3A5F', fontSize: 16, fontWeight: 'bold' },
  rodape: { padding: 16, paddingBottom: 32, borderTopWidth: 1, borderTopColor: '#ddd' },
  botao: { backgroundColor: '#1F3A5F', padding: 16, borderRadius: 8, alignItems: 'center' },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  inativo: { opacity: 0.4 },
});
