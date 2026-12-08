document.addEventListener('DOMContentLoaded', () => {
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  document.querySelectorAll('form[data-confirmar]').forEach((form) => {
    form.addEventListener('submit', (evento) => {
      if (!window.confirm(form.dataset.confirmar)) evento.preventDefault();
    });
  });

  document.querySelectorAll('[data-enviar-ao-mudar]').forEach((campo) => {
    campo.addEventListener('change', () => campo.form.submit());
  });

  const principal = document.getElementById('foto-principal');
  const atual = document.getElementById('foto-atual');
  document.querySelectorAll('.miniatura').forEach((botao) => {
    botao.addEventListener('click', () => {
      principal.src = botao.dataset.foto;
      if (atual) atual.textContent = botao.dataset.indice;
      document.querySelectorAll('.miniatura').forEach((m) => m.classList.remove('ativa'));
      botao.classList.add('ativa');
    });
  });

  const negociar = document.querySelector('.form-negociar');
  if (negociar) {
    const campoValor = negociar.querySelector('.campo-valor');
    const inputValor = campoValor.querySelector('input');
    const botao = negociar.querySelector('button[type="submit"]');
    const atualizar = () => {
      const proposta = negociar.querySelector('input[name="tipo"]:checked').value === 'proposta';
      campoValor.hidden = !proposta;
      inputValor.required = proposta;
      botao.textContent = proposta ? botao.dataset.rotuloProposta : botao.dataset.rotuloCompra;
    };
    negociar.querySelectorAll('input[name="tipo"]').forEach((r) => r.addEventListener('change', atualizar));
    atualizar();
  }

  const simulador = document.querySelector('.simulador');
  if (simulador) {
    const preco = Number(simulador.dataset.preco);
    const entrada = document.getElementById('sim-entrada');
    const parcelas = document.getElementById('sim-parcelas');
    const juros = document.getElementById('sim-juros');
    const calcular = () => {
      const valorEntrada = preco * Math.min(Math.max(Number(entrada.value) || 0, 0), 90) / 100;
      const financiado = preco - valorEntrada;
      const n = Number(parcelas.value);
      const i = (Number(juros.value) || 0) / 100;
      const parcela = i === 0 ? financiado / n : financiado * (i * (1 + i) ** n) / ((1 + i) ** n - 1);
      document.getElementById('sim-valor-entrada').textContent = brl.format(valorEntrada);
      document.getElementById('sim-parcela').textContent = `${n}x ${brl.format(parcela)}`;
    };
    [entrada, parcelas, juros].forEach((campo) => campo.addEventListener('input', calcular));
    calcular();
  }

  const formAnuncio = document.getElementById('form-anuncio');
  if (formAnuncio) {
    const categoria = formAnuncio.querySelector('select[name="categoria_id"]');
    const aplicarTipo = () => {
      const tipo = formAnuncio.querySelector('input[name="tipo"]:checked').value;
      formAnuncio.querySelectorAll('.campo-carro').forEach((el) => { el.hidden = tipo !== 'carro'; });
      formAnuncio.querySelectorAll('.campo-moto').forEach((el) => { el.hidden = tipo !== 'moto'; });
      formAnuncio.querySelector('input[name="cilindrada"]').required = tipo === 'moto';
      categoria.querySelectorAll('optgroup').forEach((grupo) => {
        const visivel = grupo.dataset.tipo === tipo;
        grupo.hidden = !visivel;
        grupo.disabled = !visivel;
      });
      const escolhida = categoria.selectedOptions[0];
      if (escolhida && escolhida.dataset.tipo && escolhida.dataset.tipo !== tipo) categoria.value = '';
    };
    formAnuncio.querySelectorAll('input[name="tipo"]').forEach((r) => r.addEventListener('change', aplicarTipo));
    aplicarTipo();

    const arquivos = formAnuncio.querySelector('input[name="fotos"]');
    const previa = formAnuncio.querySelector('.previa-fotos');
    arquivos.addEventListener('change', () => {
      previa.innerHTML = '';
      Array.from(arquivos.files).slice(0, 10).forEach((arquivo) => {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(arquivo);
        img.alt = arquivo.name;
        previa.appendChild(img);
      });
    });
  }
});
