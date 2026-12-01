import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import Icon from "../components/Icon.jsx";
import "../styles/landing.css";

// Pagina inicial publica (rota /). Apresenta o EcoWatt e leva para login/cadastro.
export default function Landing() {
  const { autenticado } = useAuth();
  const { alternarTema } = useTheme();

  const recursos = [
    {
      icon: "calendar",
      titulo: "Registre seu consumo",
      texto: "Lance o consumo mensal em kWh e acompanhe o histórico mês a mês.",
    },
    {
      icon: "plug",
      titulo: "Cadastre equipamentos",
      texto: "Saiba o consumo esperado de cada aparelho e onde o gasto se concentra.",
    },
    {
      icon: "chart",
      titulo: "Dashboard e relatórios",
      texto: "Indicadores, gráficos e relatórios em PDF para enxergar tudo de forma clara.",
    },
    {
      icon: "trending",
      titulo: "Previsão com IA",
      texto: "Um modelo projeta seu consumo dos próximos meses a partir do histórico.",
    },
    {
      icon: "battery",
      titulo: "Metas e alertas",
      texto: "Defina uma meta mensal e receba o alerta quando o consumo se aproximar dela.",
    },
    {
      icon: "leaf",
      titulo: "Consumo consciente",
      texto: "Transforme dados em decisões de economia e reduza o desperdício de energia.",
    },
  ];

  const planos = [
    {
      nome: "Gratuito",
      preco: "R$ 0",
      periodo: "/mês",
      descricao: "Porta de entrada para organizar e acompanhar sua conta de luz.",
      destaque: false,
      cta: "Criar conta gratuita",
      itens: [
        "Registro mensal de consumo em kWh",
        "Dashboard com indicadores e histórico",
        "Cadastro de equipamentos",
        "Metas e alertas de consumo",
      ],
    },
    {
      nome: "Premium",
      preco: "R$ 9,90",
      periodo: "/mês",
      descricao: "Antecipe gastos e tome decisões antes da fatura fechar.",
      destaque: true,
      cta: "Começar no Premium",
      itens: [
        "Tudo do plano Gratuito",
        "Previsão de consumo dos próximos meses com IA",
        "Simulação de impacto de novos equipamentos",
        "Exportação de relatórios completos em PDF",
      ],
    },
  ];

  return (
    <div className="landing">
      {/* Cabeçalho */}
      <header className="landing-header">
        <div className="landing-logo">
          <Icon name="leaf" size={24} /> EcoWatt
        </div>
        <nav className="landing-nav">
          <button
            type="button"
            className="landing-tema"
            onClick={alternarTema}
            title="Alternar tema"
          >
            <Icon name="sun" size={16} />
          </button>
          {autenticado ? (
            <Link to="/dashboard" className="landing-btn">
              Ir ao painel
            </Link>
          ) : (
            <>
              <Link to="/login" className="landing-link">
                Entrar
              </Link>
              <Link to="/cadastro" className="landing-btn">
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Destaque principal */}
      <section className="landing-hero">
        <div className="landing-hero-texto">
          <span className="landing-eyebrow">Monitoramento de energia</span>
          <h1>
            Entenda e controle o seu <span>consumo de energia</span>.
          </h1>
          <p>
            O EcoWatt reúne o registro do seu consumo, o gasto de cada
            equipamento, metas, relatórios e uma previsão com inteligência
            artificial — tudo em um só lugar, para a conta de luz deixar de ser
            uma surpresa no fim do mês.
          </p>
          <div className="landing-hero-acoes">
            <Link to="/cadastro" className="landing-btn grande">
              Começar agora
            </Link>
            <Link to="/login" className="landing-link grande">
              Já tenho conta →
            </Link>
          </div>
        </div>
        <div className="landing-hero-arte" aria-hidden="true">
          <div className="landing-card-flutuante">
            <div className="lcf-linha">
              <span>Consumo do mês</span>
              <strong>182 kWh</strong>
            </div>
            <div className="lcf-barra">
              <div className="lcf-barra-fill" style={{ width: "72%" }} />
            </div>
            <div className="lcf-linha muted">
              <span>Meta: 250 kWh</span>
              <span className="lcf-ok">dentro da meta</span>
            </div>
            <div className="lcf-previsao">
              <Icon name="trending" size={16} />
              Previsão (IA): ~190 kWh no próximo mês
            </div>
          </div>
        </div>
      </section>

      {/* Recursos */}
      <section className="landing-recursos">
        <h2>O que você consegue fazer</h2>
        <div className="landing-grid">
          {recursos.map((r) => (
            <article key={r.titulo} className="landing-recurso">
              <div className="landing-recurso-ico">
                <Icon name={r.icon} size={22} />
              </div>
              <h3>{r.titulo}</h3>
              <p>{r.texto}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Planos e Preços */}
      <section className="landing-precos" id="precos">
        <h2>Planos simples e transparentes</h2>
        <p className="landing-precos-sub">
          Comece gratuitamente e desbloqueie previsão com IA, simulador e
          relatórios em PDF quando precisar.
        </p>

        <div className="landing-precos-grid">
          {planos.map((plano) => (
            <article
              key={plano.nome}
              className={`landing-plano ${plano.destaque ? "destaque" : ""}`}
            >
              {plano.destaque && (
                <span className="landing-plano-badge">Recomendado</span>
              )}
              <h3>{plano.nome}</h3>
              <div className="landing-plano-valor">
                <strong>{plano.preco}</strong>
                <span>{plano.periodo}</span>
              </div>
              <p className="landing-plano-desc">{plano.descricao}</p>

              <ul className="landing-plano-lista">
                {plano.itens.map((item) => (
                  <li key={item}>
                    <span className="landing-plano-check">✓</span> {item}
                  </li>
                ))}
              </ul>

              <Link
                to={autenticado ? "/dashboard" : "/cadastro"}
                className={`landing-btn grande ${plano.destaque ? "" : "secundario"}`}
              >
                {autenticado ? "Acessar painel" : plano.cta}
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Chamada final */}
      <section className="landing-cta">
        <h2>Comece a economizar hoje</h2>
        <p>Crie sua conta gratuita e acompanhe seu consumo em minutos.</p>
        <Link to="/cadastro" className="landing-btn grande">
          Criar conta gratuita
        </Link>
      </section>

      <footer className="landing-footer">
        <span>
          <Icon name="leaf" size={16} /> EcoWatt
        </span>
        <span>Projeto Aplicado IV · UniSENAI Santa Catarina · 2026</span>
      </footer>
    </div>
  );
}