import { createContext, useContext, useEffect, useState } from "react";

// Preferencias de acessibilidade do usuario, persistidas em localStorage e
// aplicadas globalmente via atributos no <html>, no mesmo padrao do tema:
//   - font-size no proprio <html>      -> escala toda a UI (tudo usa rem/em)
//   - data-contrast="alto"             -> CSS sobrescreve as cores (alto contraste)
//   - data-reduzir-anim="sim"          -> CSS desliga transicoes/animacoes
//   - data-fonte-legivel="sim"         -> fonte mais legivel (apoio a dislexia)
//   - data-destacar-links="sim"        -> links sublinhados e destacados
//   - data-espacamento="amplo"         -> mais espaco entre linhas e letras
//   - data-cursor="grande"             -> cursor ampliado
//
// Todas as opcoes tem efeito real; o CSS correspondente vive em acessibilidade.css.

const AccessibilityContext = createContext(null);

const CHAVE = "ecowatt-a11y";

// Fonte base. 100% = 16px. Limites para nao quebrar o layout.
const FONTE_PADRAO = 100;
const FONTE_MIN = 90;
const FONTE_MAX = 140;
const FONTE_PASSO = 10;

const PADRAO = {
  fonte: FONTE_PADRAO,
  altoContraste: false,
  reduzirAnimacoes: false,
  fonteLegivel: false,
  destacarLinks: false,
  espacamento: false,
  cursorGrande: false,
};

function clampFonte(valor) {
  return Math.min(FONTE_MAX, Math.max(FONTE_MIN, valor));
}

function lerPreferencias() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const p = JSON.parse(bruto);
      return {
        ...PADRAO,
        ...p,
        fonte: clampFonte(p.fonte ?? FONTE_PADRAO),
      };
    }
  } catch {
    /* ignora valores invalidos */
  }
  return { ...PADRAO };
}

export function AccessibilityProvider({ children }) {
  const [prefs, setPrefs] = useState(lerPreferencias);

  // Aplica as preferencias no documento e as salva sempre que mudam.
  useEffect(() => {
    const html = document.documentElement;

    html.style.fontSize = `${prefs.fonte}%`;

    const toggleAttr = (attr, ligado, valor = "sim") => {
      if (ligado) {
        html.setAttribute(attr, valor);
      } else {
        html.removeAttribute(attr);
      }
    };

    toggleAttr("data-contrast", prefs.altoContraste, "alto");
    toggleAttr("data-reduzir-anim", prefs.reduzirAnimacoes);
    toggleAttr("data-fonte-legivel", prefs.fonteLegivel);
    toggleAttr("data-destacar-links", prefs.destacarLinks);
    toggleAttr("data-espacamento", prefs.espacamento, "amplo");
    toggleAttr("data-cursor", prefs.cursorGrande, "grande");

    try {
      localStorage.setItem(CHAVE, JSON.stringify(prefs));
    } catch {
      /* ignora */
    }
  }, [prefs]);

  function aumentarFonte() {
    setPrefs((p) => ({ ...p, fonte: clampFonte(p.fonte + FONTE_PASSO) }));
  }
  function diminuirFonte() {
    setPrefs((p) => ({ ...p, fonte: clampFonte(p.fonte - FONTE_PASSO) }));
  }
  function alternar(chave) {
    setPrefs((p) => ({ ...p, [chave]: !p[chave] }));
  }
  function restaurar() {
    setPrefs({ ...PADRAO });
  }

  const ehPadrao = Object.keys(PADRAO).every((k) => prefs[k] === PADRAO[k]);

  const valor = {
    ...prefs,
    fonteMin: prefs.fonte <= FONTE_MIN,
    fonteMax: prefs.fonte >= FONTE_MAX,
    padrao: ehPadrao,
    aumentarFonte,
    diminuirFonte,
    alternar,
    restaurar,
  };

  return (
    <AccessibilityContext.Provider value={valor}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error(
      "useAccessibility deve ser usado dentro de <AccessibilityProvider>"
    );
  }
  return ctx;
}
