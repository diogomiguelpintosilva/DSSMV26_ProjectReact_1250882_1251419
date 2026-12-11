import { StatusBar } from 'expo-status-bar';
import useStore from './src/flux/useStore';
import AuthStore from './src/stores/AuthStore';
import NavStore, { Ecras } from './src/stores/NavStore';
import LoginEcra from './src/ecras/LoginEcra';
import MenuEcra from './src/ecras/MenuEcra';
import PlanearRotaEcra from './src/ecras/PlanearRotaEcra';
import EscolherRotaEcra from './src/ecras/EscolherRotaEcra';

// Escolhe o ecrã a mostrar: sem sessão é o login; com sessão é o que a NavStore indicar.
function EcraAtual() {
  const { utilizador } = useStore(AuthStore);
  const { ecra } = useStore(NavStore);

  if (!utilizador) return <LoginEcra />;

  switch (ecra) {
    case Ecras.PLANEAR_ROTA:
      return <PlanearRotaEcra />;
    case Ecras.ESCOLHER_ROTA:
      return <EscolherRotaEcra />;
    default:
      return <MenuEcra />;
  }
}

export default function App() {
  return (
    <>
      <StatusBar style="auto" />
      <EcraAtual />
    </>
  );
}
