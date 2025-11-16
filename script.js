const descricao = document.getElementById('descricao');
const valor = document.getElementById('valor');
const tipo = document.getElementById('tipo');
const categoria = document.getElementById('categoria');
const adicionar = document.getElementById('adicionar');
const lista = document.getElementById('lista');
const saldo = document.getElementById('saldo');
const filtroCategoria = document.getElementById('filtroCategoria');

let transacoes = JSON.parse(localStorage.getItem('transacoes')) || [];
let graficoPizza, graficoLinha;

function atualizarLista() {
  lista.innerHTML = '';
  let total = 0;
  let entradas = 0;
  let saidas = 0;
  let saldoHistorico = [];
  let categoriaFiltro = filtroCategoria.value;

  const transacoesFiltradas = categoriaFiltro === 'todas'
    ? transacoes
    : transacoes.filter(t => t.categoria === categoriaFiltro);

  transacoesFiltradas.forEach((t) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${t.descricao} (${t.categoria}) - R$ ${t.valor.toFixed(2)}</span>
      <button class="excluir">🗑️</button>
    `;
    li.classList.add(t.tipo);
    lista.appendChild(li);

    // botão excluir
    li.querySelector('.excluir').addEventListener('click', () => {
      if (confirm('Deseja realmente excluir esta transação?')) {
        transacoes = transacoes.filter(x => x !== t);
        atualizarLista();
      }
    });

    if (t.tipo === 'entrada') {
      entradas += t.valor;
      total += t.valor;
    } else {
      saidas += t.valor;
      total -= t.valor;
    }

    saldoHistorico.push(total);
  });

  saldo.textContent = `R$ ${total.toFixed(2)}`;
  localStorage.setItem('transacoes', JSON.stringify(transacoes));
  atualizarGraficos(entradas, saidas, saldoHistorico);
}

function atualizarGraficos(entradas, saidas, saldoHistorico) {
  const ctxPizza = document.getElementById('graficoPizza').getContext('2d');
  const ctxLinha = document.getElementById('graficoLinha').getContext('2d');

  if (graficoPizza) graficoPizza.destroy();
  if (graficoLinha) graficoLinha.destroy();

  graficoPizza = new Chart(ctxPizza, {
    type: 'pie',
    data: {
      labels: ['Entradas', 'Saídas'],
      datasets: [{
        data: [entradas, saidas],
        backgroundColor: ['#4CAF50', '#F44336']
      }]
    },
    options: {
      plugins: {
        title: {
          display: true,
          text: 'Entradas x Saídas'
        }
      }
    }
  });

  graficoLinha = new Chart(ctxLinha, {
    type: 'line',
    data: {
      labels: transacoes.map((_, i) => `#${i + 1}`),
      datasets: [{
        label: 'Saldo ao longo do tempo',
        data: saldoHistorico,
        borderColor: '#2196F3',
        fill: false
      }]
    },
    options: {
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

adicionar.addEventListener('click', () => {
  if (!descricao.value || !valor.value) {
    alert('Preencha todos os campos!');
    return;
  }

  transacoes.push({
    descricao: descricao.value,
    valor: parseFloat(valor.value),
    tipo: tipo.value,
    categoria: categoria.value
  });

  descricao.value = '';
  valor.value = '';
  atualizarLista();
});

filtroCategoria.addEventListener('change', atualizarLista);
atualizarLista();
document.getElementById('exportar').addEventListener('click', () => {
  if (transacoes.length === 0) {
    alert("Não há transações para exportar!");
    return;
  }

  let csv = "Descrição,Valor,Tipo,Categoria\n";

  transacoes.forEach(t => {
    csv += `${t.descricao},${t.valor},${t.tipo},${t.categoria}\n`;
  });

  // Criar o arquivo
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "transacoes.csv";
  link.click();
});