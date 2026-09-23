export const id = 'diario';
export const titulo = 'Diário';

export function render() {
  return `
  <div class="secao">
    <section class="cartao"><h2>Diário e anotações</h2>
      <textarea aria-label="Diário e anotações" data-bind="diario" style="min-height:60vh"
        placeholder="Sessões, NPCs, pistas, dívidas, promessas…"></textarea>
    </section>
  </div>`;
}

export function montar() {}
