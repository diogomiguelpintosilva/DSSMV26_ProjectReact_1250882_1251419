import { useState, useEffect, useMemo } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { montarSequencia } from '../utilitarios/resumo';
import { formatarTempo } from '../utilitarios/formatacao';

// Um vídeo da sequência. Passa ao seguinte quando acaba, ou quando passa o tempo previsto
// (que é mais curto no último vídeo, se a sequência passaria dos 2 minutos).
function ClipeVideo({ endereco, duracaoMs, aoAcabar }) {
  const leitor = useVideoPlayer({ uri: endereco }, (p) => p.play());

  useEffect(() => {
    const fim = leitor.addListener('playToEnd', aoAcabar);
    const limite = setTimeout(aoAcabar, duracaoMs + 500);
    return () => {
      fim.remove();
      clearTimeout(limite);
    };
  }, [leitor]);

  return <VideoView style={estilos.media} player={leitor} nativeControls={false} contentFit="cover" />;
}

// Uma foto da sequência: aparece durante o tempo previsto (3 segundos).
function FotoTemporizada({ endereco, duracaoMs, aoAcabar }) {
  useEffect(() => {
    const limite = setTimeout(aoAcabar, duracaoMs);
    return () => clearTimeout(limite);
  }, []);
  return <Image style={estilos.media} source={{ uri: endereco }} resizeMode="cover" />;
}

// Vídeo resumo da atividade: mostra uma a seguir à outra as fotos e os vídeos que foram
// capturados (no máximo 2 minutos). "entradas" são as capturas da atividade.
export default function ReprodutorResumo({ entradas }) {
  const sequencia = useMemo(() => montarSequencia(entradas), [entradas]);
  const [indice, setIndice] = useState(-1); // -1: ainda não começou; itens.length: acabou
  const { itens, totalMs } = sequencia;

  if (itens.length === 0) {
    return <Text style={estilos.vazio}>Sem fotos nem vídeos nesta atividade.</Text>;
  }

  const aReproduzir = indice >= 0 && indice < itens.length;
  const item = aReproduzir ? itens[indice] : null;
  const seguinte = () => setIndice((i) => i + 1);

  return (
    <View>
      <View style={estilos.janela}>
        {item && item.tipo === 'VIDEO' ? (
          <ClipeVideo key={indice} endereco={item.caminho} duracaoMs={item.duracaoMs} aoAcabar={seguinte} />
        ) : null}
        {item && item.tipo === 'FOTO' ? (
          <FotoTemporizada key={indice} endereco={item.caminho} duracaoMs={item.duracaoMs} aoAcabar={seguinte} />
        ) : null}
        {!aReproduzir ? (
          <Pressable style={estilos.comecar} onPress={() => setIndice(0)}>
            <Text style={estilos.textoComecar}>
              {indice < 0 ? '▶  Ver vídeo resumo' : '↻  Ver outra vez'}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={estilos.legenda}>
        {aReproduzir ? 'Capturas: ' + (indice + 1) + ' de ' + itens.length : 'Duração: ' + formatarTempo(totalMs)}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  janela: { height: 220, backgroundColor: '#000', borderRadius: 8, overflow: 'hidden', justifyContent: 'center' },
  media: { width: '100%', height: '100%' },
  comecar: { position: 'absolute', alignSelf: 'center', padding: 12 },
  textoComecar: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  legenda: { color: '#555', fontSize: 13, marginTop: 6 },
  vazio: { color: '#666' },
});
