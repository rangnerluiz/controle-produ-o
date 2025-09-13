document.addEventListener('DOMContentLoaded', () => {
    // --- Seletores de Elementos ---
    const menuToggle = document.getElementById('menu-toggle');
    const mainMenu = document.getElementById('main-menu');
    const pageOverlay = document.getElementById('page-overlay');
    const logoutBtn = document.getElementById('logout-btn');
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const editProfileModal = document.getElementById('edit-profile-modal');

    // --- Funções ---
    const getUsersFromStorage = () => {
        const usersJSON = localStorage.getItem('appUsers');
        try {
            return usersJSON ? JSON.parse(usersJSON) : {};
        } catch (e) {
            console.error("Erro ao analisar usuários do localStorage:", e);
            return {};
        }
    };

    const displayUserName = () => {
        const userEmail = sessionStorage.getItem('userEmail');
        const userRole = sessionStorage.getItem('userRole');
        const userDisplayNameElement = document.getElementById('user-display-name');
        const userDisplayRoleElement = document.getElementById('user-display-role');

        if (userEmail && userDisplayNameElement) {
            const allUsers = getUsersFromStorage();
            const currentUser = allUsers[userEmail];
            if (currentUser && currentUser.nome) {
                userDisplayNameElement.textContent = `${currentUser.nome} ${currentUser.sobrenome || ''}`.trim();
            } else {
                userDisplayNameElement.textContent = 'Usuário';
            }
        }

        if (userRole && userDisplayRoleElement) {
            userDisplayRoleElement.textContent = userRole;
        }
    };

    const initializePage = () => {
        displayUserName();

        // Exibe o link de "Gerenciar Usuários" se o usuário for admin
        const userRole = sessionStorage.getItem('userRole');
        const manageUsersLink = document.getElementById('manage-users-link');
        const activityLogLink = document.getElementById('activity-log-link');

        if (userRole === 'adm' && manageUsersLink) {
            manageUsersLink.style.display = 'block';
        }
        if (userRole === 'adm' && activityLogLink) {
            activityLogLink.style.display = 'block';
        }
    };

    // --- Event Listeners ---

    // Lógica do Menu
    if (menuToggle && mainMenu && pageOverlay) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mainMenu.classList.toggle('is-open');
            menuToggle.classList.toggle('is-active', isOpen);
            pageOverlay.classList.toggle('is-visible', isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });
    }

    // Lógica para fechar o menu e modais
    document.addEventListener('click', (e) => {
        // Fecha o menu ao clicar fora (no overlay)
        if (mainMenu && mainMenu.classList.contains('is-open') && !mainMenu.contains(e.target) && e.target !== menuToggle) {
            mainMenu.classList.remove('is-open');
            menuToggle.classList.remove('is-active');
            pageOverlay.classList.remove('is-visible');
            document.body.style.overflow = '';
        }

        // Fecha o modal de perfil ao clicar no botão de fechar ou fora dele
        if (editProfileModal && editProfileModal.style.display === 'flex') {
            if (e.target.matches('#close-profile-modal, .close-btn') || e.target === editProfileModal) {
                editProfileModal.style.display = 'none';
            }
        }
    });

    // Lógica do botão de Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.clear();
            window.location.href = 'login.html';
        });
    }

    // --- LÓGICA DO MODAL DE EDIÇÃO DE PERFIL ---
    if (editProfileBtn && editProfileModal) {
        const form = document.getElementById('edit-profile-form');
        const showPasswordBtn = document.getElementById('show-password-change-btn');
        const passwordFields = document.getElementById('password-change-fields');
        const messageDiv = document.getElementById('profile-message');

        editProfileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const userEmail = sessionStorage.getItem('userEmail');
            if (!userEmail) return;

            const allUsers = getUsersFromStorage();
            const currentUser = allUsers[userEmail];

            // Preenche o formulário com os dados atuais
            form.querySelector('#profile-email').value = userEmail;
            form.querySelector('#profile-nome').value = currentUser.nome || '';
            form.querySelector('#profile-sobrenome').value = currentUser.sobrenome || '';
            form.querySelector('#profile-contato').value = currentUser.contato || '';

            // Reseta o formulário de senha e mensagens
            passwordFields.style.display = 'none';
            showPasswordBtn.style.display = 'block';
            form.querySelector('#profile-old-password').value = '';
            form.querySelector('#profile-new-password').value = '';
            form.querySelector('#profile-confirm-password').value = '';
            messageDiv.style.display = 'none';

            editProfileModal.style.display = 'flex';
        });

        showPasswordBtn.addEventListener('click', () => {
            passwordFields.style.display = 'block';
            showPasswordBtn.style.display = 'none';
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            messageDiv.style.display = 'none';
            messageDiv.className = 'form-message'; // Reseta classes de cor

            const userEmail = sessionStorage.getItem('userEmail');
            const allUsers = getUsersFromStorage();
            const currentUser = allUsers[userEmail];

            // Lógica de alteração de senha
            const oldPassword = form.querySelector('#profile-old-password').value;
            const newPassword = form.querySelector('#profile-new-password').value;
            if (passwordFields.style.display === 'block' && (oldPassword || newPassword)) {
                if (currentUser.password !== oldPassword) {
                    messageDiv.textContent = 'A senha antiga está incorreta.';
                    messageDiv.classList.add('error');
                    messageDiv.style.display = 'block';
                    return;
                }
                if (!newPassword || newPassword !== form.querySelector('#profile-confirm-password').value) {
                    messageDiv.textContent = 'As novas senhas não coincidem ou estão em branco.';
                    messageDiv.classList.add('error');
                    messageDiv.style.display = 'block';
                    return;
                }
                currentUser.password = newPassword;
            }

            // Atualiza os outros dados
            currentUser.nome = form.querySelector('#profile-nome').value.trim();
            currentUser.sobrenome = form.querySelector('#profile-sobrenome').value.trim();
            currentUser.contato = form.querySelector('#profile-contato').value.trim();

            // Salva os dados atualizados
            localStorage.setItem('appUsers', JSON.stringify(allUsers));
            displayUserName(); // Atualiza o nome no menu

            // Exibe mensagem de sucesso e fecha o modal
            messageDiv.textContent = 'Dados salvos com sucesso!';
            messageDiv.classList.add('success');
            messageDiv.style.display = 'block';

            setTimeout(() => {
                editProfileModal.style.display = 'none';
            }, 1500);
        });
    }

    // --- Inicialização ---
    initializePage();
});
