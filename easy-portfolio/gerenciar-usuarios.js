document.addEventListener('DOMContentLoaded', () => {
    // --- Proteção de Rota ---
    // A variável `userPermissions` vem de `auth.js`
    if (typeof userPermissions === 'undefined' || sessionStorage.getItem('userRole') !== 'adm') {
        alert('Acesso negado. Esta página é apenas para administradores.');
        window.location.href = 'index.html';
        return;
    }

    // --- Seletores ---
    const userListBody = document.getElementById('user-list-body');
    const editModal = document.getElementById('edit-user-role-modal');
    const editForm = document.getElementById('edit-user-role-form');
    const searchInput = document.getElementById('user-search-input');
    const addUserBtn = document.getElementById('add-user-btn');
    const addUserModal = document.getElementById('add-user-modal');
    const closeAddUserModalBtn = document.getElementById('close-add-user-modal');
    const addUserForm = document.getElementById('add-user-form');
    const resetPasswordModal = document.getElementById('reset-password-modal');
    const resetPasswordForm = document.getElementById('reset-password-form');
    const resetPasswordMessageDiv = document.getElementById('reset-password-message');
    const addUserMessageDiv = document.getElementById('add-user-message');
    const roleSelect = document.getElementById('user-role-select');
    const paginationControls = document.getElementById('pagination-controls');
    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');
    const pageInfo = document.getElementById('page-info');
    const tableHeader = document.querySelector('table thead');

    let currentEditingEmail = null;
    let currentPage = 1;
    let sortColumn = 'name'; // Coluna de ordenação padrão
    let sortDirection = 'asc'; // Direção de ordenação padrão
    const rowsPerPage = 10; // Defina quantos usuários por página

    // --- Funções de Dados ---
    const getUsersFromStorage = () => {
        const usersJSON = localStorage.getItem('appUsers');
        try {
            return usersJSON ? JSON.parse(usersJSON) : {};
        } catch (e) {
            console.error("Erro ao analisar usuários do localStorage:", e);
            return {};
        }
    };

    const saveUsersToStorage = (users) => {
        localStorage.setItem('appUsers', JSON.stringify(users));
    };

    const logActivity = (action) => {
        const adminEmail = sessionStorage.getItem('userEmail');
        if (!adminEmail) return;

        const logEntry = {
            timestamp: new Date().toISOString(),
            admin: adminEmail,
            action: action
        };

        const logsJSON = localStorage.getItem('appActivityLog');
        const logs = logsJSON ? JSON.parse(logsJSON) : [];
        logs.unshift(logEntry); // Adiciona o log mais recente no início
        localStorage.setItem('appActivityLog', JSON.stringify(logs));
    };

    // --- Funções de UI ---
    const renderUserTable = () => {
        const users = getUsersFromStorage();
        const loggedInUserEmail = sessionStorage.getItem('userEmail');
        const searchTerm = searchInput.value.toLowerCase();
        userListBody.innerHTML = ''; // Limpa a tabela
 
        // 1. Filtrar usuários primeiro
        const filteredUsers = Object.entries(users).filter(([email, user]) => {
            const fullName = `${user.nome || ''} ${user.sobrenome || ''}`.trim() || 'N/A';
            return fullName.toLowerCase().includes(searchTerm) || email.toLowerCase().includes(searchTerm);
        });

        // 2. Ordenar usuários
        filteredUsers.sort(([, a], [, b]) => {
            let valA, valB;

            if (sortColumn === 'name') {
                valA = `${a.nome || ''} ${a.sobrenome || ''}`.trim().toLowerCase();
                valB = `${b.nome || ''} ${b.sobrenome || ''}`.trim().toLowerCase();
            } else {
                // Para 'email' e 'role'
                valA = (a[sortColumn] || '').toLowerCase();
                valB = (b[sortColumn] || '').toLowerCase();
            }

            if (valA < valB) return -1;
            if (valA > valB) return 1;
            return 0;
        });

        if (sortDirection === 'desc') {
            filteredUsers.reverse();
        }

        // 3. Calcular paginação
        const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = startIndex + rowsPerPage;
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
        // 4. Renderizar a tabela
        if (paginatedUsers.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 4;
            td.textContent = 'Nenhum usuário encontrado.';
            td.style.textAlign = 'center';
            tr.appendChild(td);
            userListBody.appendChild(tr);
        } else {
            paginatedUsers.forEach(([email, user]) => {
                const fullName = `${user.nome || ''} ${user.sobrenome || ''}`.trim() || 'N/A';
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${fullName}</td>
                    <td>${email}</td>
                    <td>${user.role || 'N/A'}</td>
                    <td class="user-actions">
                        <button class="edit-user-btn" data-email="${email}" aria-label="Editar Função">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="reset-password-btn" data-email="${email}" aria-label="Resetar Senha">
                            <i class="fas fa-key"></i>
                        </button>
                        <button class="delete-user-btn" data-email="${email}" ${email === loggedInUserEmail ? 'disabled' : ''} aria-label="Excluir Usuário">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                `;
                userListBody.appendChild(tr);
            });
        }

        // 5. Renderizar controles de paginação e indicadores de ordenação
        renderPaginationControls(totalPages);
        updateSortIndicators();
    };

    const openEditModal = (email) => {
        const users = getUsersFromStorage();
        const user = users[email];
        if (!user) return;

        currentEditingEmail = email;
        editModal.querySelector('#editing-user-email').textContent = email;
        roleSelect.value = user.role;
        editModal.style.display = 'flex';
    };

    const closeEditModal = () => {
        editModal.style.display = 'none';
        currentEditingEmail = null;
    };

    const openResetPasswordModal = (email) => {
        currentEditingEmail = email;
        resetPasswordModal.querySelector('#resetting-user-email').textContent = email;
        resetPasswordForm.reset();
        resetPasswordMessageDiv.style.display = 'none';
        resetPasswordModal.style.display = 'flex';
    };

    const deleteUser = (email) => {
        if (!confirm(`Tem certeza que deseja excluir o usuário ${email}? Esta ação não pode ser desfeita.`)) {
            return;
        }
        const users = getUsersFromStorage();
        delete users[email];
        logActivity(`Excluiu o usuário: ${email}`);
        saveUsersToStorage(users);
        renderUserTable();
    };

    const renderPaginationControls = (totalPages) => {
        if (totalPages <= 1) {
            paginationControls.style.display = 'none';
            return;
        }
        paginationControls.style.display = 'flex';
        pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages;
    };

    const showAddUserMessage = (message, isError = true) => {
        addUserMessageDiv.textContent = message;
        addUserMessageDiv.className = 'form-message'; // Reseta classes
        if (isError) {
            addUserMessageDiv.classList.add('error');
        }
        addUserMessageDiv.style.display = 'block';
    };

    const updateSortIndicators = () => {
        document.querySelectorAll('th.sortable').forEach(th => {
            th.classList.remove('sorted-asc', 'sorted-desc');
            if (th.dataset.sortBy === sortColumn) {
                th.classList.add(sortDirection === 'asc' ? 'sorted-asc' : 'sorted-desc');
            }
        });
    };

    // --- Event Listeners ---

    // Filtro de busca
    searchInput.addEventListener('input', () => {
        currentPage = 1; // Reseta para a primeira página ao buscar
        renderUserTable();
    });

    // Abrir o modal de adicionar
    addUserBtn.addEventListener('click', () => {
        addUserForm.reset();
        addUserMessageDiv.style.display = 'none';
        addUserModal.style.display = 'flex';
    });

    // Submissão do formulário de adição
    addUserForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addUserMessageDiv.style.display = 'none';

        const formData = new FormData(addUserForm);
        const email = formData.get('email');
        const newUser = {
            nome: formData.get('nome'),
            sobrenome: formData.get('sobrenome'),
            password: formData.get('password'),
            role: formData.get('role'),
            contato: ''
        };

        if (!email || !newUser.password || !newUser.nome) {
            showAddUserMessage('Nome, Email e Senha são obrigatórios.');
            return;
        }

        const users = getUsersFromStorage();
        if (users[email]) {
            showAddUserMessage('Este email já está em uso.');
            return;
        }

        users[email] = newUser;
        saveUsersToStorage(users);
        logActivity(`Criou o usuário: ${email} com a função '${newUser.role}'`);
        renderUserTable();
        addUserModal.style.display = 'none'; // Fecha o modal em caso de sucesso
    });

    // Delegação de eventos para os botões na tabela
    userListBody.addEventListener('click', (e) => {
        const editButton = e.target.closest('.edit-user-btn');
        if (editButton) {
            openEditModal(editButton.dataset.email);
            return;
        }

        const resetButton = e.target.closest('.reset-password-btn');
        if (resetButton) {
            openResetPasswordModal(resetButton.dataset.email);
            return;
        }

        const deleteButton = e.target.closest('.delete-user-btn');
        if (deleteButton) {
            deleteUser(deleteButton.dataset.email);
            return;
        }
    });

    // Delegação de eventos para fechar modais
    document.addEventListener('click', (e) => {
        // Fecha ao clicar no botão 'x'
        if (e.target.matches('.close-btn')) {
            e.target.closest('.modal').style.display = 'none';
        }
        // Fecha ao clicar no overlay (fundo)
        if (e.target.matches('.modal')) {
            e.target.style.display = 'none';
        }
    });

    // Submissão do formulário de edição
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!currentEditingEmail) return;

        const newRole = roleSelect.value;
        const users = getUsersFromStorage();

        if (users[currentEditingEmail]) {
            users[currentEditingEmail].role = newRole;
            logActivity(`Alterou a função do usuário ${currentEditingEmail} para '${newRole}'`);
            saveUsersToStorage(users);
            renderUserTable();
            closeEditModal();
        } else {
            alert('Erro: Usuário não encontrado.');
        }
    });

    // Submissão do formulário de reset de senha
    resetPasswordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!currentEditingEmail) return;

        const newPassword = resetPasswordForm.querySelector('#new-password').value;
        const confirmPassword = resetPasswordForm.querySelector('#confirm-new-password').value;

        if (!newPassword || newPassword !== confirmPassword) {
            resetPasswordMessageDiv.textContent = 'As senhas não coincidem ou estão em branco.';
            resetPasswordMessageDiv.className = 'form-message error';
            resetPasswordMessageDiv.style.display = 'block';
            return;
        }

        const users = getUsersFromStorage();
        if (users[currentEditingEmail]) {
            users[currentEditingEmail].password = newPassword;
            logActivity(`Resetou a senha do usuário ${currentEditingEmail}`);
            saveUsersToStorage(users);

            resetPasswordMessageDiv.textContent = 'Senha alterada com sucesso!';
            resetPasswordMessageDiv.className = 'form-message success';
            resetPasswordMessageDiv.style.display = 'block';

            setTimeout(() => {
                resetPasswordModal.style.display = 'none';
                currentEditingEmail = null;
            }, 1500);
        }
    });

    // Event Listeners para paginação
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderUserTable();
        }
    });

    nextPageBtn.addEventListener('click', () => {
        // A verificação do limite é feita ao desabilitar o botão em renderPaginationControls
        currentPage++;
        renderUserTable();
    });

    // Ordenação da tabela
    tableHeader.addEventListener('click', (e) => {
        const headerCell = e.target.closest('.sortable');
        if (!headerCell) return;

        const newSortColumn = headerCell.dataset.sortBy;

        if (sortColumn === newSortColumn) {
            sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            sortColumn = newSortColumn;
            sortDirection = 'asc';
        }
        currentPage = 1; // Volta para a primeira página ao reordenar
        renderUserTable();
    });

    // --- Inicialização ---
    renderUserTable();
});