// URL da API de autenticação
const API_URL = 'https://localhost:7268/GerarToken';

// Lógica para a página de login
if (document.getElementById('loginBtn')) {
    document.getElementById('loginBtn').addEventListener('click', async () => {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Validação simples
        if (!username || !password) {
            alert("Por favor, preencha todos os campos.");
            return;
        }

        // Enviando requisição para autenticação
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username: username, password: password }),
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token); // Armazena o token no Local Storage
            window.location.href = 'index.html'; // Redireciona para a página da To-Do List
        } else {
            const errorText = await response.text(); // Obtem a mensagem de erro
            alert(errorText); // Exibe a mensagem de erro
        }
    });
}

// Lógica para a página da To-Do List
if (document.getElementById('adicionarBtn')) {
    const tarefaInput = document.getElementById('tarefaInput');
    const idInput = document.getElementById('idInput');
    const adicionarBtn = document.getElementById('adicionarBtn');
    const editarBtn = document.getElementById('editarBtn');
    const removerBtn = document.getElementById('removerBtn');
    const getBtn = document.getElementById('getBtn');
    const resultado = document.getElementById('resultado');
    const API_TODO_URL = 'https://localhost:7192'; // URL da API da To-Do List

    // Verifica se o usuário está autenticado
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Por favor, faça o login primeiro.');
        window.location.href = 'login.html'; // Redireciona para a página de login se não houver token
    }

    // Função para buscar as tarefas do backend
    async function fetchTarefas() {
        try {
            const response = await fetch(`${API_TODO_URL}/GET`, {
                headers: {
                    'Authorization': `Bearer ${token}` // Adiciona o token ao cabeçalho
                }
            });

            if (response.ok) {
                const tarefas = await response.json(); // Obtém o JSON da resposta
                resultado.innerHTML = ''; // Limpa o conteúdo anterior

                if (Array.isArray(tarefas) && tarefas.length > 0) {
                    tarefas.forEach(tarefa => {
                        const div = document.createElement('div');
                        div.textContent = `ID: ${tarefa.id}, Tarefa: ${tarefa.tarefa}`;
                        resultado.appendChild(div); // Adiciona cada tarefa à exibição
                    });
                } else {
                    resultado.innerHTML = 'Nenhuma tarefa encontrada.';
                }
            } else {
                resultado.innerHTML = 'Erro ao buscar tarefas: ' + response.statusText;
            }
        } catch (error) {
            resultado.innerHTML = 'Erro de rede. Tente novamente mais tarde.';
            console.error('Erro:', error);
        }
    }

    // Função para adicionar tarefa
    async function adicionarTarefa() {
        if (!tarefaInput.value) return;
        const novaTarefa = { tarefa: tarefaInput.value };

        await fetch(`${API_TODO_URL}/POST`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Adiciona o token ao cabeçalho
            },
            body: JSON.stringify(novaTarefa),
        });
        tarefaInput.value = ''; // Limpa a entrada
        fetchTarefas();
    }

    // Função para editar tarefa
    async function editarTarefa() {
        const id = idInput.value;
        const nomeTarefa = tarefaInput.value;

        // Adicionando validação
        if (!id || !nomeTarefa) {
            alert("Por favor, preencha o ID e a tarefa.");
            return;
        }

        const novaTarefa = { id: Number(id), tarefa: nomeTarefa };
        await fetch(`${API_TODO_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Adiciona o token ao cabeçalho
            },
            body: JSON.stringify(novaTarefa),
        });
        tarefaInput.value = ''; // Limpa a entrada
        idInput.value = ''; // Limpa a entrada
        fetchTarefas();
    }

    // Função para remover tarefa
    async function removerTarefa() {
        const id = idInput.value;
        if (!id) return; // Adicionando validação

        await fetch(`${API_TODO_URL}/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}` // Adiciona o token ao cabeçalho
            },
        });
        tarefaInput.value = ''; // Limpa a entrada
        idInput.value = ''; // Limpa a entrada
        fetchTarefas();
    }

    // Eventos dos botões
    adicionarBtn.addEventListener('click', adicionarTarefa);
    editarBtn.addEventListener('click', editarTarefa);
    removerBtn.addEventListener('click', removerTarefa);
    getBtn.addEventListener('click', fetchTarefas);

    // Fetch tasks on page load
    fetchTarefas();
}