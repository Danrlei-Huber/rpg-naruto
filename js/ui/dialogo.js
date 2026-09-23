import { escapar } from './html.js';

function elemento() {
  return document.getElementById('dialogo');
}

export function abrirDialogo({ titulo, corpoHTML, botoes = [{ rotulo: 'Fechar', valor: 'fechar', primario: true }] }) {
  const dlg = elemento();
  dlg.innerHTML = `
    <form method="dialog" class="dialogo">
      <h2 class="dialogo__titulo">${escapar(titulo)}</h2>
      <div class="dialogo__corpo">${corpoHTML}</div>
      <div class="dialogo__botoes">
        ${botoes.map((b) =>
          `<button type="submit" value="${escapar(b.valor)}" class="${b.primario ? 'primario' : ''} ${b.perigo ? 'perigo' : ''}">${escapar(b.rotulo)}</button>`,
        ).join('')}
      </div>
    </form>`;
  return new Promise((resolver) => {
    dlg.addEventListener('close', () => resolver(dlg.returnValue || 'cancelar'), { once: true });
    dlg.returnValue = '';
    dlg.showModal();
  });
}

export async function confirmar(mensagem, { titulo = 'Confirmar', rotuloOk = 'Confirmar', perigo = false } = {}) {
  const r = await abrirDialogo({
    titulo,
    corpoHTML: `<p>${escapar(mensagem)}</p>`,
    botoes: [
      { rotulo: 'Cancelar', valor: 'cancelar' },
      { rotulo: rotuloOk, valor: 'ok', primario: !perigo, perigo },
    ],
  });
  return r === 'ok';
}

export async function avisar(titulo, mensagem) {
  await abrirDialogo({ titulo, corpoHTML: `<p>${escapar(mensagem)}</p>` });
}
