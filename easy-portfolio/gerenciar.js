document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('user-search-input');
    
    // Verifica se o campo de busca existe na página antes de adicionar o listener
    if (searchInput) {
        searchInput.addEventListener('input', filterUsers);
    }

    function filterUsers() {
        // 1. Pega o termo de busca e converte para minúsculas para uma busca case-insensitive
        const searchTerm = searchInput.value.toLowerCase();

        // 2. Pega todas as linhas de usuário (que funcionam como cards no mobile)
        const userRows = document.querySelectorAll('tbody tr');

        // 3. Itera sobre cada linha/card
        userRows.forEach(row => {
            // Pega todo o texto dentro da linha/card e converte para minúsculas
            const rowText = row.textContent.toLowerCase();

            // 4. Verifica se o texto do card inclui o termo da busca
            if (rowText.includes(searchTerm)) {
                // Se incluir, mostra o card. Usar '' remove o estilo inline 'display: none'
                // e permite que o CSS (display: block ou display: table-row) assuma o controle.
                row.style.display = ''; 
            } else {
                // Se não incluir, esconde o card
                row.style.display = 'none';
            }
        });
    }

    // --- Lógica de Ações da Tabela (Excluir, Editar) usando EVENT DELEGATION ---
    // Adicionamos um único listener ao corpo da tabela para mais eficiência e
    // para garantir que funcione para usuários adicionados dinamicamente.
    const tableBody = document.querySelector('tbody');
    if (tableBody) {
        tableBody.addEventListener('click', (event) => {
            // Encontra o botão que foi clicado, mesmo que o clique seja no ícone (<i>) dentro dele.
            const button = event.target.closest('button');

            // Se o clique não foi em um botão, não faz nada.
            if (!button) {
                return;
            }

            // Verifica se é o botão de excluir
            if (button.classList.contains('delete-user-btn')) {
                event.preventDefault();
                const isConfirmed = window.confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.');

                if (isConfirmed) {
                    const userRow = button.closest('tr');
                    if (userRow) {
                        userRow.remove();
                    }
                }
            }

            // Futuramente, podemos adicionar a lógica para o botão de editar aqui
            if (button.classList.contains('edit-user-btn')) {
                // Lógica para editar o usuário...
            }
        });
    }

    // --- Lógica para o Modal de Adicionar/Editar Usuário ---
    const modal = document.getElementById('user-modal');
    const addUserBtn = document.getElementById('add-user-btn');
    const closeModalBtn = document.querySelector('.close-modal-btn');

    // Função para abrir o modal
    const openModal = () => {
        if (modal) modal.classList.add('is-active');
    };

    // Função para fechar o modal
    const closeModal = () => {
        if (modal) modal.classList.remove('is-active');
    };

    // Abre o modal ao clicar em "Adicionar Usuário"
    if (addUserBtn) {
        addUserBtn.addEventListener('click', openModal);
    }

    // Fecha o modal ao clicar no botão 'X'
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    // Fecha o modal ao clicar fora do conteúdo (no overlay)
    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });
    }

    // Fecha o modal ao pressionar a tecla 'Escape'
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('is-active')) {
            closeModal();
        }
    });
});