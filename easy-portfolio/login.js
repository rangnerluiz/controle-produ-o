document.addEventListener('DOMContentLoaded', () => {
    // Se o usuário já estiver logado, redireciona para a página inicial
    if (sessionStorage.getItem('userEmail')) {
        window.location.href = 'index.html';
        return;
    }

    // --- Seletores de Elementos ---
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const errorMessageDiv = document.getElementById('login-error');
    const rememberMeCheckbox = document.getElementById('remember-me');

    // --- Funções de Dados ---
    const getUsersFromStorage = () => {
        const usersJSON = localStorage.getItem('appUsers');
        // Adiciona usuários padrão se não houver nenhum (importante para o primeiro acesso)
        const defaultUsers = {
            'adm@email.com': { password: 'adm123', role: 'adm', nome: 'Admin', sobrenome: 'do Site' },
            'user@email.com': { password: 'user123', role: 'producao', nome: 'Usuário', sobrenome: 'Padrão' }
        };
        try {
            const storedUsers = usersJSON ? JSON.parse(usersJSON) : {};
            return { ...defaultUsers, ...storedUsers };
        } catch (e) {
            return defaultUsers;
        }
    };

    // Garante que os usuários existam no localStorage
    if (!localStorage.getItem('appUsers')) {
        localStorage.setItem('appUsers', JSON.stringify(getUsersFromStorage()));
    }

    // Carrega o email lembrado, se houver
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        emailInput.value = rememberedEmail;
        rememberMeCheckbox.checked = true;
    }

    // --- Lógica de Login ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        errorMessageDiv.style.display = 'none';

        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const users = getUsersFromStorage();

        if (users[email] && users[email].password === password) {
            // Sucesso: Salva a sessão e redireciona
            sessionStorage.setItem('userEmail', email);
            sessionStorage.setItem('userRole', users[email].role);

            // Lida com a opção "Lembrar-me"
            if (rememberMeCheckbox.checked) {
                localStorage.setItem('rememberedEmail', email);
            } else {
                localStorage.removeItem('rememberedEmail');
            }

            window.location.href = 'index.html';
        } else {
            // Falha: Mostra mensagem de erro
            errorMessageDiv.textContent = 'Email ou senha incorretos.';
            errorMessageDiv.style.display = 'block';
        }
    });
});