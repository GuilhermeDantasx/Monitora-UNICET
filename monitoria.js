const registrosIniciais = [
    {
        id: 1,
        perfil: "monitor",
        nome: "Lucas Carvalho",
        curso: "Sistemas para Internet",
        disciplina: "Algoritmos e Programação Web",
        horario: "Segunda e Quarta • 14:00 às 16:00",
        local: "Laboratório de Informática 02",
        vagas: "8 vagas",
        observacao: "Monitoria prática de HTML, CSS, JavaScript e resolução das listas de lógica."
    },
    {
        id: 2,
        perfil: "aluno",
        nome: "Guilherme Dantas",
        curso: "Sistemas para Internet",
        disciplina: "Engenharia de Requisitos",
        horario: "Quinta-feira • 17:00 às 18:00",
        local: "Biblioteca Central",
        vagas: "-",
        observacao: "Busco apoio para revisão de requisitos funcionais e diagramas."
    },
    {
        id: 3,
        perfil: "monitor",
        nome: "Mariana Sousa",
        curso: "Direito",
        disciplina: "Direito Constitucional I",
        horario: "Terça e Quinta • 16:30 às 18:00",
        local: "Sala Virtual Microsoft Teams",
        vagas: "12 vagas",
        observacao: "Revisão de Direitos e Garantias Fundamentais e preparação para avaliação."
    }
];

let cadastros = JSON.parse(localStorage.getItem('unicet_landing_cadastros')) || registrosIniciais;
let filtroAtual = 'todos';

const roleButtons = document.querySelectorAll('.role-option');
const inputPerfil = document.getElementById('tipo-perfil');
const camposMonitor = document.getElementById('campos-monitor');
const textoBotaoSubmit = document.getElementById('texto-botao-submit');
const formCadastro = document.getElementById('form-cadastro');

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
        lucide.createIcons();
    }
    atualizarMural();
});

roleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        roleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const role = btn.getAttribute('data-role');
        inputPerfil.value = role;

        if (role === 'monitor') {
            camposMonitor.classList.remove('hidden');
            textoBotaoSubmit.textContent = 'REALIZAR CADASTRO COMO MONITOR';
        } else {
            camposMonitor.classList.add('hidden');
            textoBotaoSubmit.textContent = 'REALIZAR CADASTRO COMO ALUNO';
        }
    });
});

formCadastro.addEventListener('submit', (e) => {
    e.preventDefault();

    const nomeDigitado = document.getElementById('nome').value.trim();
    if (!nomeDigitado) {
        mostrarToast('Por favor, digite seu nome antes de cadastrar!');
        return;
    }

    const perfil = inputPerfil.value;
    const disciplinaDigitada = document.getElementById('disciplina').value.trim();
    const horarioDigitado = document.getElementById('horario').value.trim();
    const obsDigitada = document.getElementById('observacao').value.trim();
    const localDigitado = document.getElementById('local').value.trim();
    const vagasDigitadas = document.getElementById('vagas').value || '8';

    const novoRegistro = {
        id: Date.now(),
        perfil: perfil,
        nome: nomeDigitado,
        curso: document.getElementById('curso').value,
        disciplina: disciplinaDigitada || 'Monitoria Geral UNI·CET',
        horario: horarioDigitado || 'Horário a combinar',
        local: perfil === 'monitor' ? (localDigitado || 'Campus UNI·CET') : 'A combinar',
        vagas: perfil === 'monitor' ? `${vagasDigitadas} vagas` : '-',
        observacao: obsDigitada || (perfil === 'monitor' ? 'Atendimento disponível para dúvidas da disciplina.' : 'Interessado em participar das sessões de monitoria.')
    };

    cadastros.unshift(novoRegistro);
    localStorage.setItem('unicet_landing_cadastros', JSON.stringify(cadastros));

    formCadastro.reset();
    document.querySelector(`.role-option[data-role="${perfil}"]`).click();

    atualizarMural();
    mostrarToast(perfil === 'monitor' 
        ? 'Monitoria cadastrada com sucesso!' 
        : 'Aluno cadastrado com sucesso!');

    document.getElementById('secao-registros').scrollIntoView({ behavior: 'smooth' });
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filtroAtual = btn.getAttribute('data-filter');
        atualizarMural();
    });
});

function atualizarMural() {
    const mural = document.getElementById('mural-cadastros');

    const totalMonitores = cadastros.filter(c => c.perfil === 'monitor').length;
    const totalAlunos = cadastros.filter(c => c.perfil === 'aluno').length;

    document.getElementById('count-monitores').textContent = totalMonitores;
    document.getElementById('count-alunos').textContent = totalAlunos;
    document.getElementById('badge-todos').textContent = cadastros.length;
    document.getElementById('badge-monitores').textContent = totalMonitores;
    document.getElementById('badge-alunos').textContent = totalAlunos;

    const filtrados = filtroAtual === 'todos' 
        ? cadastros 
        : cadastros.filter(c => c.perfil === filtroAtual);

    if (filtrados.length === 0) {
        mural.innerHTML = `<p style="color: var(--text-gray); grid-column: 1/-1;">Nenhum cadastro encontrado nesta categoria ainda.</p>`;
        return;
    }

    mural.innerHTML = filtrados.map(item => {
        const isMonitor = item.perfil === 'monitor';
        return `
            <div class="card-registro ${isMonitor ? 'tipo-monitor' : 'tipo-aluno'}">
                <div>
                    <div class="card-top">
                        <span class="badge-perfil ${item.perfil}">
                            ${isMonitor ? 'MONITORIA OFERTADA' : 'ALUNO INSCRITO'}
                        </span>
                        <span class="tag-curso">${item.curso}</span>
                    </div>
                    <h3>${item.disciplina}</h3>
                    <p class="card-obs">${item.observacao}</p>
                </div>

                <div>
                    <div class="card-meta">
                        <div class="meta-item">
                            <i data-lucide="user"></i>
                            <span><strong>${item.nome}</strong></span>
                        </div>
                        <div class="meta-item">
                            <i data-lucide="clock"></i>
                            <span>${item.horario}</span>
                        </div>
                        ${isMonitor ? `
                        <div class="meta-item">
                            <i data-lucide="map-pin"></i>
                            <span>${item.local} • <strong>${item.vagas}</strong></span>
                        </div>` : ''}
                    </div>

                    <div class="card-actions">
                        <button class="btn-remover" onclick="removerCadastro(${item.id})">
                            Remover Registro
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    if (window.lucide) {
        lucide.createIcons();
    }
}

window.removerCadastro = function(id) {
    cadastros = cadastros.filter(c => c.id !== id);
    localStorage.setItem('unicet_landing_cadastros', JSON.stringify(cadastros));
    atualizarMural();
    mostrarToast('Registro removido do mural.');
};

function mostrarToast(mensagem) {
    const toast = document.getElementById('toast');
    toast.textContent = mensagem;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3500);
}