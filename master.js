// Banco de dados em memória temporária (carrega do LocalStorage se existir)
let historicoItens = JSON.parse(localStorage.getItem('priceMasterHistory')) || [];

// 1. Sistema de Gerenciamento de Abas
function mudarAba(idAba) {
    // Esconde todas as seções
    document.querySelectorAll('.app-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove o estado ativo de todos os botões do menu
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Ativa a aba e o botão correspondente
    document.getElementById(idAba).classList.add('active');
    
    // Encontra o botão clicado com base no parâmetro
    const mapeamentoBotoes = {
        'dashboard': 0, 'servicos': 1, 'produtos': 2, 'mercado': 3, 'historico': 4
    };
    document.querySelectorAll('.tab-btn')[mapeamentoBotoes[idAba]].classList.add('active');

    // Executa atualizações de contexto se necessário
    if (idAba === 'historico') renderizarHistorico();
    if (idAba === 'mercado') renderizarSelectMercado();
}

// 2. Lógica de Cálculo: Serviços (Custo da Hora)
function calcularServico() {
    const custoFixo = parseFloat(document.getElementById('servCustoFixo').value) || 0;
    const horasMes = parseFloat(document.getElementById('servHorasMes').value) || 0;
    const margem = parseFloat(document.getElementById('servMargem').value) || 0;
    const impostos = parseFloat(document.getElementById('servImpostos').value) || 0;

    if (horasMes <= 0) {
        alert("As horas trabalhadas no mês precisam ser maiores que zero.");
        return;
    }

    const custoHoraBase = custoFixo / horasMes;
    const somaPorcentagens = margem + impostos;

    if (somaPorcentagens >= 100) {
        alert("A soma de margem e impostos não pode atingir ou passar de 100%.");
        return;
    }

    const precoHoraFinal = custoHoraBase / (1 - (somaPorcentagens / 100));

    document.getElementById('resultadoServico').innerText = `Seu valor de hora ideal: ${formatarMoeda(precoHoraFinal)}`;

    // Salva no histórico automaticamente
    salvarNoHistorico("Sua Hora de Trabalho", custoHoraBase, margem, precoHoraFinal);
}

// 3. Lógica de Cálculo: Produtos (Precificação com Markup)
function calcularProduto() {
    const nome = document.getElementById('prodNome').value.trim() || "Produto Sem Nome";
    const custoCompra = parseFloat(document.getElementById('prodCustoCompra').value) || 0;
    const margem = parseFloat(document.getElementById('prodMargem').value) || 0;
    const taxas = parseFloat(document.getElementById('prodTaxas').value) || 0;

    const somaPorcentagens = margem + taxas;
    if (somaPorcentagens >= 100) {
        alert("A soma de margem e taxas não pode ser maior ou igual a 100%.");
        return;
    }

    const precoVendaFinal = custoCompra / (1 - (somaPorcentagens / 100));

    document.getElementById('resultadoProduto').innerText = `Preço sugerido para ${nome}: ${formatarMoeda(precoVendaFinal)}`;

    // Salva no histórico e atualiza estrutura
    salvarNoHistorico(nome, custoCompra, margem, precoVendaFinal);
}

// 4. Salvar dados no LocalStorage
function salvarNoHistorico(nome, custoBase, margem, precoFinal) {
    const novoItem = {
        id: Date.now(),
        nome: nome,
        custoBase: custoBase,
        margem: margem,
        precoFinal: precoFinal
    };
    historicoItens.push(novoItem);
    localStorage.setItem('priceMasterHistory', JSON.stringify(historicoItens));
}

// 5. Renderizar tabela de histórico
function renderizarHistorico() {
    const corpoTabela = document.getElementById('tabelaHistoricoCorpo');
    corpoTabela.innerHTML = "";

    if (historicoItens.length === 0) {
        corpoTabela.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhum cálculo salvo ainda.</td></tr>`;
        return;
    }

    historicoItens.forEach(item => {
        const linha = document.createElement('tr');
        linha.innerHTML = `
            <td><strong>${item.nome}</strong></td>
            <td>${formatarMoeda(item.custoBase)}</td>
            <td>${item.margem}%</td>
            <td style="color: var(--success-green); font-weight: bold;">${formatarMoeda(item.precoFinal)}</td>
        `;
        corpoTabela.appendChild(linha);
    });
}

// 6. Inteligência de Mercado (Mock de comparação regional)
function renderizarSelectMercado() {
    const select = document.getElementById('mercadoItemSelect');
    select.innerHTML = '<option value="">-- Selecione um item calculado --</option>';

    historicoItens.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item.id;
        opt.textContent = `${item.nome} (${formatarMoeda(item.precoFinal)})`;
        select.appendChild(opt);
    });
}

function compararMercado() {
    const idSelecionado = document.getElementById('mercadoItemSelect').value;
    const painel = document.getElementById('painelMercado');

    if (!idSelecionado) {
        painel.style.display = "none";
        return;
    }

    const item = historicoItens.find(i => i.id == idSelecionado);
    
    // Simulação de Inteligência de Mercado (Gera um preço de mercado flutuando próximo ao preço de custo real)
    const precoMedianaMercado = item.custoBase * 1.85; 

    document.getElementById('txtPrecoSeu').innerText = `Seu Preço Calculado: ${formatarMoeda(item.precoFinal)}`;
    document.getElementById('txtPrecoMercado').innerText = `Mediana do Mercado Regional: ${formatarMoeda(precoMedianaMercado)}`;

    const statusNode = document.getElementById('txtStatusMercado');
    if (item.precoFinal < precoMedianaMercado) {
        statusNode.innerText = "📉 Seu preço está ALTAMENTE COMPETITIVO (Abaixo da média regional).";
        statusNode.style.color = "var(--success-green)";
    } else {
        statusNode.innerText = "⚠️ Seu preço está ACIMA da média de mercado. Verifique seus custos fixos ou agregue mais valor de marca.";
        statusNode.style.color = "#dc2626";
    }

    painel.style.display = "block";
}

// Auxiliar: Formatação de Moeda nacional
function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}