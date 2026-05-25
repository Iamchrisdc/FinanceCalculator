// --- LÓGICA DE ABAS COM TRANSIÇÃO ---
function openTab(evt, tabName) {
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(tab => tab.style.display = 'none');

    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));

    const target = document.getElementById(tabName);
    target.style.display = 'block';
    evt.currentTarget.classList.add('active');
}

function parseMoeda(v) {
    return parseFloat(v.replace(',', '.')) || 0;
}

function fmt(v) {
    return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const planos = [
    { nome: 'Trimestral', meses: 3, desc: 0, cor: 'var(--primary)' },
    { nome: 'Semestral', meses: 6, desc: 0.10, cor: 'var(--secondary)' },
    { nome: 'Anual', meses: 12, desc: 0.15, cor: 'var(--accent)' }
];

function renderOrcamentos() {
    const grid = document.getElementById('grid-orcamentos');
    grid.innerHTML = planos.map((p, i) => `
        <div class="card" style="border-top-color: ${p.cor}; animation-delay: ${i * 0.1}s">
            <h3 style="margin-top:0">${p.nome} ${p.desc > 0 ? '<span style="color:var(--off)">(' + (p.desc * 100) + '% OFF)</span>' : ''}</h3>
            <div class="input-group">
                <label>Valor Unitário (R$)</label>
                <input type="text" id="ov${i}" value="59,90" oninput="calcOrc()">
            </div>
            <div class="input-group">
                <label>Qtd. Licenças</label>
                <input type="number" id="oq${i}" value="${p.meses === 6 ? 4 : 20}" oninput="calcOrc()">
            </div>
            <div class="output-box" id="ot${i}"></div>
            <button class="copy-btn" onclick="copy(this, 'ot${i}')">Copiar Texto</button>
        </div>
    `).join('');
    calcOrc();
}

function calcOrc() {
    planos.forEach((p, i) => {
        let v = parseMoeda(document.getElementById(`ov${i}`).value);
        let q = parseInt(document.getElementById(`oq${i}`).value) || 0;
        let bruto = v * q * p.meses;
        let final = bruto * (1 - p.desc);

        let texto = `O plano ${p.nome}, ${p.desc > 0 ? 'concede o desconto de ' + (p.desc * 100) + '%.' : 'com a quantidade de licenças alterada para ' + q + ', resulta no seguinte cálculo:'}\n\n`;
        if (p.desc > 0) {
            texto += `- Cálculo Bruto: R$ ${fmt(v)} x ${q} licenças x ${p.meses} meses = R$ ${fmt(bruto)}\n`;
            texto += `- Desconto ${p.nome} (${p.desc * 100}%): R$ ${fmt(bruto)} - ${p.desc * 100}% = R$ ${fmt(final)}\n\n`;
        } else {
            texto += `- Cálculo: R$ ${fmt(v)} x ${q} licenças x ${p.meses} meses = R$ ${fmt(bruto)}\n\n`;
        }
        texto += `Portanto, o valor final do boleto é de R$ ${fmt(final)}`;
        document.getElementById(`ot${i}`).innerText = texto;
    });
}

function calcProp() {
    const fim = new Date(document.getElementById('dataFim').value);
    const aditivo = new Date(document.getElementById('dataAditivo').value);
    const valUnit = parseMoeda(document.getElementById('valUnit').value);
    const qtd = parseInt(document.getElementById('qtdLic').value) || 0;

    if (!isNaN(fim) && !isNaN(aditivo)) {
        const diffTime = fim - aditivo;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays > 0) {
            const valorDia = (valUnit * qtd) / 30;
            const totalProp = valorDia * diffDays;
            document.getElementById('resProp').innerText = `R$ ${fmt(totalProp)}`;
            document.getElementById('detalheDias').innerText = `${diffDays} dias restantes`;
        } else {
            document.getElementById('resProp').innerText = "---";
            document.getElementById('detalheDias').innerText = "Data do aditivo deve ser anterior ao fim.";
        }
    }
}

function copy(btn, id) {
    const text = document.getElementById(id).innerText;
    navigator.clipboard.writeText(text).then(() => {
        const originalText = btn.innerText;
        btn.innerText = "✓ Copiado!";
        btn.classList.add('copied');

        setTimeout(() => {
            btn.innerText = originalText;
            btn.classList.remove('copied');
        }, 2000);
    });
}

// Inicialização
renderOrcamentos();
document.getElementById('dataAditivo').value = new Date().toISOString().split('T')[0];
