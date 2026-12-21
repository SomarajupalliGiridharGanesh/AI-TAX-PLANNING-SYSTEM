import { useEffect } from 'react';

// Apply the radial reveal from the supplied button to existing controls,
// preserving their labels, semantics, and handlers.
export function RadialRevealEffects() {
  useEffect(() => {
    const selector = '.option-choice, select, .workspace-content .workspace-action, .advisor-main .advisor-prompts button';
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      let element = event.target instanceof Element ? event.target.closest(selector) : null;
      while (element) {
        if (element instanceof HTMLElement && !element.closest('.sidebar-slosh') && !(event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) {
          const rect = element.getBoundingClientRect();
          if (rect.width && rect.height) {
            element.style.setProperty('--reveal-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
            element.style.setProperty('--reveal-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
          }
        }
        element = element.parentElement?.closest(selector) ?? null;
      }
    };
    document.addEventListener('pointerover', onEnter, { passive: true });
    return () => document.removeEventListener('pointerover', onEnter);
  }, []);
  return null;
}
