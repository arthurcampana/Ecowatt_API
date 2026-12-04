import { useEffect, useRef, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext.jsx";
import Icon from "./Icon.jsx";
import "../styles/acessibilidade.css";

const POS_CHAVE = "ecowatt-a11y-pos";
const TAM_FAB = 52;
const MARGEM = 12;

// Simbolo universal de acessibilidade (figura humana em circulo), inline.
function IconeAcessibilidade({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="4" r="2" />
      <path d="M4.5 8.5c0 .6.4 1 .9 1.1l4.1.9v3l-1.7 5.2a1 1 0 0 0 1.9.6L11.5 15h1l1.8 4.3a1 1 0 0 0 1.9-.6L14.5 13.5v-3l4.1-.9c.5-.1.9-.5.9-1.1a1 1 0 0 0-1.2-1l-5 1.1c-.9.2-1.7.2-2.6 0l-5-1.1a1 1 0 0 0-1.2 1z" />
    </svg>
  );
}

// Posicao inicial: canto superior direito. Presa dentro da viewport.
function posicaoInicial() {
  try {
    const salvo = JSON.parse(localStorage.getItem(POS_CHAVE));
    if (salvo && typeof salvo.x === "number" && typeof salvo.y === "number") {
      return prender(salvo.x, salvo.y);
    }
  } catch {
    /* ignora */
  }
  const x = window.innerWidth - TAM_FAB - MARGEM;
  return { x, y: MARGEM };
}

function prender(x, y) {
  const maxX = window.innerWidth - TAM_FAB - MARGEM;
  const maxY = window.innerHeight - TAM_FAB - MARGEM;
  return {
    x: Math.min(Math.max(MARGEM, x), Math.max(MARGEM, maxX)),
    y: Math.min(Math.max(MARGEM, y), Math.max(MARGEM, maxY)),
  };
}

export default function WidgetAcessibilidade() {
  const a11y = useAccessibility();

  const [aberto, setAberto] = useState(false);
  const [pos, setPos] = useState(posicaoInicial);
  const botaoRef = useRef(null);
  const painelRef = useRef(null);

  // Estado de arraste (em ref para nao re-renderizar a cada movimento).
  const drag = useRef({ ativo: false, moveu: false, dx: 0, dy: 0 });

  // Reposiciona se a janela encolher (mantem a bolinha visivel).
  useEffect(() => {
    function onResize() {
      setPos((p) => prender(p.x, p.y));
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Esc fecha o painel e devolve o foco ao botao.
  useEffect(() => {
    if (!aberto) return;
    function onKey(e) {
      if (e.key === "Escape") {
        setAberto(false);
        botaoRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    painelRef.current?.querySelector("button, input")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto]);

  // ---- Arraste (mouse + toque) ----
  function pontoDe(e) {
    const t = e.touches?.[0] ?? e;
    return { px: t.clientX, py: t.clientY };
  }

  function iniciarArraste(e) {
    const { px, py } = pontoDe(e);
    drag.current = {
      ativo: true,
      moveu: false,
      dx: px - pos.x,
      dy: py - pos.y,
      inicioX: px,
      inicioY: py,
    };
    window.addEventListener("mousemove", mover);
    window.addEventListener("mouseup", soltar);
    window.addEventListener("touchmove", mover, { passive: false });
    window.addEventListener("touchend", soltar);
  }

  function mover(e) {
    if (!drag.current.ativo) return;
    if (e.cancelable) e.preventDefault();
    const { px, py } = pontoDe(e);
    // So conta como arraste depois de passar de um limiar (evita que um
    // clique com micro-tremor seja interpretado como arraste).
    const dist =
      Math.abs(px - drag.current.inicioX) + Math.abs(py - drag.current.inicioY);
    if (dist > 4) {
      drag.current.moveu = true;
    }
    setPos(prender(px - drag.current.dx, py - drag.current.dy));
  }

  function soltar() {
    window.removeEventListener("mousemove", mover);
    window.removeEventListener("mouseup", soltar);
    window.removeEventListener("touchmove", mover);
    window.removeEventListener("touchend", soltar);
    if (drag.current.ativo) {
      setPos((p) => {
        try {
          localStorage.setItem(POS_CHAVE, JSON.stringify(p));
        } catch {
          /* ignora */
        }
        return p;
      });
    }
    drag.current.ativo = false;
  }

  function aoClicar() {
    // Se acabou de arrastar, nao abre/fecha o painel.
    if (drag.current.moveu) {
      drag.current.moveu = false;
      return;
    }
    setAberto((v) => !v);
  }

  // Painel ancorado na posicao atual da bolinha. Abre para baixo se houver
  // espaco abaixo dela, senao para cima; e alinhado pela esquerda da bolinha,
  // mas vira para a esquerda se nao couber a largura do painel a direita.
  const LARGURA_PAINEL = 290;
  const abreParaBaixo = pos.y < window.innerHeight / 2;
  const cabeADireita = pos.x + LARGURA_PAINEL <= window.innerWidth - MARGEM;

  const estiloPainel = cabeADireita
    ? { left: pos.x }
    : { right: Math.max(MARGEM, window.innerWidth - (pos.x + TAM_FAB)) };

  if (abreParaBaixo) {
    estiloPainel.top = pos.y + TAM_FAB + 10;
  } else {
    estiloPainel.bottom = window.innerHeight - pos.y + 10;
  }

  const toggles = [
    { chave: "altoContraste", rotulo: "Alto contraste" },
    { chave: "fonteLegivel", rotulo: "Fonte para dislexia" },
    { chave: "destacarLinks", rotulo: "Destacar links" },
    { chave: "espacamento", rotulo: "Mais espaçamento" },
    { chave: "cursorGrande", rotulo: "Cursor grande" },
    { chave: "reduzirAnimacoes", rotulo: "Reduzir animações" },
  ];

  return (
    <>
      <button
        ref={botaoRef}
        type="button"
        className="a11y-fab"
        style={{ left: pos.x, top: pos.y }}
        aria-expanded={aberto}
        aria-haspopup="dialog"
        aria-label="Opções de acessibilidade (arraste para mover)"
        onMouseDown={iniciarArraste}
        onTouchStart={iniciarArraste}
        onClick={aoClicar}
      >
        <IconeAcessibilidade />
      </button>

      {aberto && (
        <>
          <div className="a11y-backdrop" onClick={() => setAberto(false)} aria-hidden="true" />

          <div
            ref={painelRef}
            className="a11y-painel"
            style={estiloPainel}
            role="dialog"
            aria-modal="false"
            aria-label="Acessibilidade"
          >
            <div className="a11y-painel-head">
              <h2>Acessibilidade</h2>
              <button
                type="button"
                className="a11y-fechar"
                onClick={() => {
                  setAberto(false);
                  botaoRef.current?.focus();
                }}
                aria-label="Fechar painel de acessibilidade"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            {/* Tamanho da fonte */}
            <div className="a11y-grupo">
              <span className="a11y-rotulo" id="a11y-fonte-lbl">
                Tamanho do texto
              </span>
              <div className="a11y-fonte-ctrl" role="group" aria-labelledby="a11y-fonte-lbl">
                <button
                  type="button"
                  onClick={a11y.diminuirFonte}
                  disabled={a11y.fonteMin}
                  aria-label="Diminuir o tamanho do texto"
                >
                  A−
                </button>
                <span className="a11y-fonte-valor" aria-live="polite">
                  {a11y.fonte}%
                </span>
                <button
                  type="button"
                  onClick={a11y.aumentarFonte}
                  disabled={a11y.fonteMax}
                  aria-label="Aumentar o tamanho do texto"
                >
                  A+
                </button>
              </div>
            </div>

            {/* Toggles */}
            {toggles.map((t) => (
              <label className="a11y-opcao" key={t.chave}>
                <span>{t.rotulo}</span>
                <input
                  type="checkbox"
                  checked={a11y[t.chave]}
                  onChange={() => a11y.alternar(t.chave)}
                />
              </label>
            ))}

            <button
              type="button"
              className="a11y-restaurar"
              onClick={a11y.restaurar}
              disabled={a11y.padrao}
            >
              Restaurar padrão
            </button>

            <p className="a11y-dica">Dica: arraste a bolinha para reposicioná-la.</p>
          </div>
        </>
      )}
    </>
  );
}
