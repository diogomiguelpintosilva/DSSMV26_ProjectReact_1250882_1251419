import { StatusBar } from 'expo-status-bar';
import useStore from './src/flux/useStore';
import AuthStore from './src/stores/AuthStore';
import NavStore, { Ecras } from './src/stores/NavStore';
import LoginEcra from './src/ecras/LoginEcra';
import MenuEcra from './src/ecras/MenuEcra';
import PlanearRotaEcra from './src/ecras/PlanearRotaEcra';
import EscolherRotaEcra from './src/ecras/EscolherRotaEcra';
import AtividadeEcra from './src/ecras/AtividadeEcra';
import ResumoEcra from './src/ecras/ResumoEcra';
import HistoricoEcra from './src/ecras/HistoricoEcra';
import DetalheAtividadeEcra from './src/ecras/DetalheAtividadeEcra';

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
    case Ecras.ATIVIDADE:
      return <AtividadeEcra />;
    case Ecras.RESUMO:
      return <ResumoEcra />;
    case Ecras.HISTORICO:
      return <HistoricoEcra />;
    case Ecras.DETALHE:
      return <DetalheAtividadeEcra />;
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
