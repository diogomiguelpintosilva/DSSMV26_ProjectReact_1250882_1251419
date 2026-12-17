import { useRef, useState } from 'react';
import { Modal, View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { registarFoto, registarVideo } from '../actions/multimediaActions';

// Câmara em ecrã inteiro para tirar uma foto ou gravar um vídeo.
// É uma janela por cima do ecrã da atividade, para que a atividade (GPS, tempo) continue a correr.
// modo: 'FOTO' ou 'VIDEO'. Depois de capturar, o ficheiro segue para o Firebase e a janela fecha.
export default function CapturaMultimedia({ visivel, modo, aoFechar }) {
  const camara = useRef(null);
  const [permissaoCamara, pedirCamara] = useCameraPermissions();
  const [permissaoMicro, pedirMicro] = useMicrophonePermissions();
  const [pronta, setPronta] = useState(false);
  const [gravando, setGravando] = useState(false);

  const precisaMicro = modo === 'VIDEO';
  const temPermissoes = permissaoCamara?.granted && (!precisaMicro || permissaoMicro?.granted);

  async function pedirPermissoes() {
    await pedirCamara();
    if (precisaMicro) await pedirMicro();
  }

  function fechar() {
    setPronta(false);
    setGravando(false);
    aoFechar();
  }

  async function tirarFoto() {
    try {
      const foto = await camara.current.takePictureAsync({ quality: 0.5 });
      registarFoto(foto.uri); // o envio continua em segundo plano
      fechar();
    } catch (e) {
      Alert.alert('Não foi possível tirar a foto', e.message);
    }
  }

  async function gravarVideo() {
    const inicio = Date.now();
    setGravando(true);
    try {
      // só devolve quando a gravação pára (botão "Parar" ou fim do tempo máximo)
      const video = await camara.current.recordAsync({ maxDuration: 60 });
      registarVideo(video.uri, Date.now() - inicio);
      fechar();
    } catch (e) {
      setGravando(false);
      Alert.alert('Não foi possível gravar o vídeo', e.message);
    }
  }

  function pararVideo() {
    camara.current.stopRecording();
  }

  return (
    <Modal visible={visivel} animationType="slide" onRequestClose={fechar}>
      <View style={estilos.ecra}>
        {!temPermissoes ? (
          <View style={estilos.centro}>
            <Text style={estilos.texto}>
              {precisaMicro
                ? 'A aplicação precisa de acesso à câmara e ao microfone.'
                : 'A aplicação precisa de acesso à câmara.'}
            </Text>
            <Pressable style={estilos.botao} onPress={pedirPermissoes}>
              <Text style={estilos.textoBotao}>Permitir</Text>
            </Pressable>
            <Pressable onPress={fechar}>
              <Text style={estilos.cancelar}>Cancelar</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <CameraView
              ref={camara}
              style={estilos.camara}
              facing="back"
              mode={modo === 'VIDEO' ? 'video' : 'picture'}
              onCameraReady={() => setPronta(true)}
            />
            <View style={estilos.controlos}>
              {!gravando ? (
                <Pressable onPress={fechar}>
                  <Text style={estilos.cancelar}>Cancelar</Text>
                </Pressable>
              ) : (
                <Text style={estilos.gravando}>A gravar…</Text>
              )}
              {modo === 'FOTO' ? (
                <Pressable
                  style={[estilos.disparo, !pronta && estilos.inativo]}
                  disabled={!pronta}
                  onPress={tirarFoto}
                />
              ) : gravando ? (
                <Pressable style={[estilos.disparo, estilos.parar]} onPress={pararVideo} />
              ) : (
                <Pressable
                  style={[estilos.disparo, estilos.gravar, !pronta && estilos.inativo]}
                  disabled={!pronta}
                  onPress={gravarVideo}
                />
              )}
              <View style={estilos.espaco} />
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  ecra: { flex: 1, backgroundColor: '#000' },
  camara: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  texto: { color: '#fff', fontSize: 16, textAlign: 'center', marginBottom: 16 },
  botao: { backgroundColor: '#1F3A5F', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  controlos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
    backgroundColor: '#000',
  },
  cancelar: { color: '#fff', fontSize: 16, marginTop: 16, width: 80 },
  gravando: { color: '#E53935', fontSize: 16, fontWeight: 'bold', width: 80 },
  espaco: { width: 80 },
  disparo: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#fff', borderWidth: 4, borderColor: '#999' },
  gravar: { backgroundColor: '#E53935' },
  parar: { backgroundColor: '#E53935', borderRadius: 8 },
  inativo: { opacity: 0.4 },
});
