/**
 * Módulo para gerenciar a funcionalidade do modal de perfil.
 * Inclui abertura, fechamento, e a lógica de recorte de imagem com Cropper.js.
 */
document.addEventListener('DOMContentLoaded', () => {
    // --- Seletores de Elementos ---
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const editProfileModal = document.getElementById('edit-profile-modal');

    // Se o modal não existir na página, não faz nada.
    if (!editProfileModal) {
        return;
    }

    const closeModalBtn = editProfileModal.querySelector('.close-btn');
    const fileInput = document.getElementById('profile-picture-upload');
    const modalImage = document.getElementById('modal-profile-picture');
    const confirmCropBtn = document.getElementById('confirm-crop-btn');
    const saveChangesBtn = editProfileModal.querySelector('button[type="submit"]');
    const profilePictureInMenu = document.getElementById('user-profile-picture');

    let cropper = null; // Instância do Cropper.js

    // --- Funções ---

    /**
     * Reseta a interface do Cropper, destruindo a instância e revertendo as mudanças visuais.
     */
    const resetCropperUI = () => {
        if (cropper) {
            cropper.destroy();
            cropper = null;
        }
        // Garante que o elemento pai da imagem existe antes de manipular classes
        if (modalImage && modalImage.parentElement) {
            modalImage.parentElement.classList.remove('cropper-container');
        }
        if (confirmCropBtn) confirmCropBtn.style.display = 'none';
        if (saveChangesBtn) saveChangesBtn.style.display = 'block';
        if (fileInput) fileInput.value = ''; // Limpa o seletor de arquivo
    };

    /**
     * Abre o modal de edição de perfil.
     */
    const openModal = () => {
        editProfileModal.style.display = 'flex';
    };

    /**
     * Fecha o modal de edição de perfil e reseta a UI do cropper.
     */
    const closeModal = () => {
        editProfileModal.style.display = 'none';
        resetCropperUI();
    };

    /**
     * Manipula a seleção de um arquivo de imagem, valida e inicializa o Cropper.
     * @param {Event} event - O evento de 'change' do input de arquivo.
     */
    const handleFileSelect = (event) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const file = files[0];
        const allowedTypes = ['image/jpeg', 'image/png'];
        const maxSizeInMB = 2;
        const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

        // Validação de tipo e tamanho
        if (!allowedTypes.includes(file.type)) {
            alert(`Tipo de arquivo inválido. Por favor, selecione uma imagem JPG ou PNG.`);
            fileInput.value = '';
            return;
        }
        if (file.size > maxSizeInBytes) {
            alert(`O arquivo é muito grande. O tamanho máximo permitido é de ${maxSizeInMB}MB.`);
            fileInput.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            modalImage.src = e.target.result;

            // Destrói a instância anterior do cropper, se houver
            if (cropper) {
                cropper.destroy();
            }

            // Adiciona a classe para o container do cropper
            modalImage.parentElement.classList.add('cropper-container');

            // Inicializa o Cropper.js
            cropper = new Cropper(modalImage, {
                aspectRatio: 1,
                viewMode: 1,
                background: false,
                autoCropArea: 0.9,
            });

            // Ajusta a UI para o modo de recorte
            confirmCropBtn.style.display = 'block';
            saveChangesBtn.style.display = 'none';
        };
        reader.readAsDataURL(file);
    };

    /**
     * Confirma o recorte, gera o blob da imagem e atualiza a foto de perfil.
     */
    const handleCropConfirm = () => {
        if (!cropper) return;

        const canvas = cropper.getCroppedCanvas({
            width: 256,
            height: 256,
        });

        canvas.toBlob((blob) => {
            if (!blob) {
                console.error('Não foi possível criar o blob da imagem.');
                return;
            }

            // AQUI VOCÊ CHAMARIA SUA FUNÇÃO DE UPLOAD PARA O FIREBASE
            // Exemplo: uploadProfilePictureToFirebase(blob);
            console.log("Blob da imagem recortada pronto para upload:", blob);
            alert("Imagem recortada! A funcionalidade de upload para o servidor seria chamada aqui.");

            // Para demonstração, atualizamos a imagem na página com a URL do blob
            const croppedImageUrl = URL.createObjectURL(blob);
            if (profilePictureInMenu) {
                profilePictureInMenu.src = croppedImageUrl;
            }
            // A imagem no modal também é atualizada para refletir o recorte
            modalImage.src = croppedImageUrl;

            // Reseta a UI e fecha o modo de recorte
            resetCropperUI();

        }, 'image/jpeg');
    };


    // --- Adicionando Event Listeners ---

    // Abrir o modal
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', openModal);
    }

    // Fechar o modal pelo botão 'X'
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    // Fechar o modal clicando fora dele (no overlay)
    window.addEventListener('click', (event) => {
        if (event.target === editProfileModal) {
            closeModal();
        }
    });

    // Fechar o modal com a tecla 'Escape'
    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && editProfileModal.style.display === 'flex') {
            closeModal();
        }
    });

    // Evento para seleção de arquivo
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }

    // Evento para confirmar o recorte
    if (confirmCropBtn) {
        confirmCropBtn.addEventListener('click', handleCropConfirm);
    }
});