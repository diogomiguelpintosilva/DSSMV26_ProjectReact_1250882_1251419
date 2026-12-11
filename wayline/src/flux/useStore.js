import { useState, useEffect } from 'react';

// Liga um ecrã a uma store e redesenha-o quando o estado muda.
// Uso:  const { utilizador } = useStore(AuthStore);
export default function useStore(store) {
  const [estado, setEstado] = useState(store.getState());

  useEffect(() => {
    // Subscreve a store enquanto o ecrã existe.
    const cancelar = store.subscribe(() => setEstado(store.getState()));
    // Apanha qualquer mudança ocorrida antes de subscrever.
    setEstado(store.getState());
    // Ao sair do ecrã, cancela a subscrição.
    return cancelar;
  }, [store]);

  return estado;
}
