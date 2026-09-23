import { escapar } from './html.js';

function elemento() {
  return document.getElementById('dialogo');
}

export function abrirDialogo({ titulo, corpoHTML, botoes = [{ rotulo: 'Fechar', valor: 'fechar', primario: true }] }) {
  const dlg = elemento();
  dlg.innerHTML = `
    <div class="dialogo">
      <h2 class="dialogo__titulo">${escapar(titulo)}</h2>
      <div class="dialogo__corpo">${corpoHTML}</div>
      <div class="dialogo__botoes">
        ${botoes.map((b) =>
          `<button type="button" value="${escapar(b.valor)}" class="${b.primario ? 'primario' : ''} ${b.perigo ? 'perigo' : ''}">${escapar(b.rotulo)}</button>`,
        ).join('')}
      </div>
    </div>`;
  // Resolve no clique do botão (síncrono) e usa "cancel"/"close" só como fallback para Esc.
  // Não depende de <form method="dialog"> nem da entrega assíncrona do evento "close".
  return new Promise((resolver) => {
    let resolvido = false;
    const fim = (valor) => { if (resolvido) return; resolvido = true; resolver(valor || 'cancelar'); };
    for (const b of dlg.querySelectorAll('.dialogo__botoes button')) {
      b.addEventListener('click', () => { dlg.close(b.value); fim(b.value); });
    }
    dlg.addEventListener('cancel', () => fim('cancelar'), { once: true });
    dlg.addEventListener('close', () => fim(dlg.returnValue), { once: true });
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
