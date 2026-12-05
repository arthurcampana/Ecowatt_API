import { useEffect } from "react";

// Prende o foco do teclado dentro de um container (focus trap) enquanto ele
// estiver ativo. Acessibilidade: ao abrir um modal, o Tab/Shift+Tab deve
// circular apenas pelos elementos focaveis do modal, e ao fechar o foco volta
// para onde estava (normalmente o botao que abriu o modal).
//
// Uso:
//   const ref = useRef(null);
//   useFocusTrap(ref, aberto);
//   <div ref={ref} role="dialog" ...>
//
// `ativo` liga/desliga o trap (passe o estado "aberto" do modal).
export function useFocusTrap(containerRef, ativo) {
  useEffect(() => {
    if (!ativo) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    // Elemento que tinha o foco antes de abrir, para devolver ao fechar.
    const focoAnterior = document.activeElement;

    const seletor =
      'a[href], button:not([disabled]), textarea:not([disabled]), ' +
      'input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    function focaveis() {
      return Array.from(container.querySelectorAll(seletor)).filter(
        (el) => el.offsetParent !== null
      );
    }

    // Foca o primeiro elemento do modal ao abrir.
    const iniciais = focaveis();
    if (iniciais.length > 0) {
      iniciais[0].focus();
    }

    function onKeyDown(e) {
      if (e.key !== "Tab") {
        return;
      }
      const itens = focaveis();
      if (itens.length === 0) {
        return;
      }
      const primeiro = itens[0];
      const ultimo = itens[itens.length - 1];

      if (e.shiftKey && document.activeElement === primeiro) {
        // Shift+Tab no primeiro: volta para o ultimo.
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        // Tab no ultimo: volta para o primeiro.
        e.preventDefault();
        primeiro.focus();
      }
    }

    container.addEventListener("keydown", onKeyDown);

    return () => {
      container.removeEventListener("keydown", onKeyDown);
      // Devolve o foco ao elemento de origem, se ele ainda existir.
      if (focoAnterior && typeof focoAnterior.focus === "function") {
        focoAnterior.focus();
      }
    };
  }, [containerRef, ativo]);
}
