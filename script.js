// Aguarda o carregamento completo da página
document.addEventListener('DOMContentLoaded', function () {
    initializeApp();
});

// Variáveis globais
let cart = [];
let isCartOpen = false;

// Inicialização da aplicação
function initializeApp() {
    setupNavigation();
    setupMobileMenu();
    setupFilters();
    setupScrollEffects();
    loadCartFromStorage();
    updateCartDisplay();

    console.log('Cardápio Online - Sabor & Arte iniciado com sucesso!');
}

// === NAVEGAÇÃO ===

// Configuração da navegação principal
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();

            // Remove classe active de todos os links
            navLinks.forEach(l => l.classList.remove('active'));

            // Adiciona classe active ao link clicado
            this.classList.add('active');

            // Scroll para a seção
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);

            // Fecha menu mobile se estiver aberto
            closeMobileMenu();
        });
    });
}

// Função para scroll suave para seções
function scrollToSection(sectionId) {
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        const offsetTop = targetSection.offsetTop - 80; // Altura do header fixo

        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// Menu hambúrguer para mobile
function setupMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');

    if (mobileMenu && navMenu) {
        mobileMenu.addEventListener('click', function () {
            navMenu.classList.toggle('active');

            // Animação do menu hambúrguer
            this.classList.toggle('active');
        });
    }
}

// Fecha menu mobile
function closeMobileMenu() {
    const navMenu = document.getElementById('nav-menu');
    const mobileMenu = document.getElementById('mobile-menu');

    if (navMenu && mobileMenu) {
        navMenu.classList.remove('active');
        mobileMenu.classList.remove('active');
    }
}

// === FILTROS DE CATEGORIA ===

function setupFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', function () {
            // Remove classe active de todos os botões
            filterButtons.forEach(btn => btn.classList.remove('active'));

            // Adiciona classe active ao botão clicado
            this.classList.add('active');

            // Obtém a categoria selecionada
            const category = this.getAttribute('data-category');

            // Filtra os itens do menu
            filterMenuItems(category, menuItems);
        });
    });
}

function filterMenuItems(category, menuItems) {
    menuItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');

        if (category === 'all' || itemCategory === category) {
            item.style.display = 'block';
            item.classList.add('show');
            item.classList.remove('hidden');
        } else {
            item.style.display = 'none';
            item.classList.add('hidden');
            item.classList.remove('show');
        }
    });

    // Scroll para a primeira seção visível após filtrar
    if (category !== 'all') {
        scrollToSection(category);
    }
}

// === CARRINHO DE COMPRAS ===

function addToCart(itemName, price) {
    // Verifica se o item já existe no carrinho
    const existingItem = cart.find(item => item.name === itemName);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: itemName,
            price: price,
            quantity: 1
        });
    }

    updateCartDisplay();
    saveCartToStorage();
    showToast(`${itemName} adicionado ao carrinho!`, 'success');

    // Animação do botão
    const button = event.target;
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = 'scale(1)';
    }, 150);
}

function removeFromCart(itemName) {
    cart = cart.filter(item => item.name !== itemName);
    updateCartDisplay();
    saveCartToStorage();
    showToast(`Item removido do carrinho`, 'info');
}

function updateQuantity(itemName, change) {
    const item = cart.find(item => item.name === itemName);

    if (item) {
        item.quantity += change;

        if (item.quantity <= 0) {
            removeFromCart(itemName);
        } else {
            updateCartDisplay();
            saveCartToStorage();
        }
    }
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.querySelector('.checkout-btn');

    // Limpa o conteúdo atual
    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Seu carrinho está vazio</p>';
        cartCount.textContent = '0';
        cartCount.classList.add('hidden');
        cartTotal.textContent = '0,00';
        if (checkoutBtn) checkoutBtn.disabled = true;
        return;
    }

    let total = 0;
    let totalItems = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        totalItems += item.quantity;

        const cartItemHTML = `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                        <button class="remove-item" onclick="removeFromCart('${item.name}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        cartItems.innerHTML += cartItemHTML;
    });

    // Atualiza contadores e total
    cartCount.textContent = totalItems;
    cartCount.classList.remove('hidden');
    cartTotal.textContent = total.toFixed(2).replace('.', ',');

    if (checkoutBtn) {
        checkoutBtn.disabled = false;
    }
}

function toggleCart() {
    const cartContainer = document.getElementById('cart-container');

    if (isCartOpen) {
        cartContainer.classList.remove('open');
        isCartOpen = false;
    } else {
        cartContainer.classList.add('open');
        isCartOpen = true;
    }
}

function checkout() {
    if (cart.length === 0) {
        showToast('Seu carrinho está vazio!', 'error');
        return;
    }

    let orderSummary = 'PEDIDO - SABOR & ARTE\n\n';
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        orderSummary += `${item.name}\n`;
        orderSummary += `Quantidade: ${item.quantity}\n`;
        orderSummary += `Preço unitário: R$ ${item.price.toFixed(2).replace('.', ',')}\n`;
        orderSummary += `Subtotal: R$ ${itemTotal.toFixed(2).replace('.', ',')}\n\n`;
    });

    orderSummary += `TOTAL: R$ ${total.toFixed(2).replace('.', ',')}`;

    // Simula envio do pedido
    showToast('Processando pedido...', 'info');

    setTimeout(() => {
        alert(`Pedido finalizado com sucesso!\n\n${orderSummary}\n\nEntraremos em contato para confirmar o pedido.`);

        // Limpa o carrinho
        cart = [];
        updateCartDisplay();
        saveCartToStorage();
        toggleCart();

        showToast('Pedido enviado com sucesso!', 'success');
    }, 1500);
}

// === ARMAZENAMENTO LOCAL ===

function saveCartToStorage() {
    localStorage.setItem('sabor-arte-cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('sabor-arte-cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// === EFEITOS DE SCROLL ===

function setupScrollEffects() {
    // Atualiza navegação ativa baseada no scroll
    window.addEventListener('scroll', function () {
        updateActiveNavigation();
        showScrollToTop();
    });

    // Observer para animações quando elementos entram na tela
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observa elementos do menu para animação
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(item);
    });
}

function updateActiveNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

function showScrollToTop() {
    // Esta função pode ser expandida para mostrar botão "voltar ao topo"
    // quando o usuário rolar a página
}

// === SISTEMA DE NOTIFICAÇÕES ===

function showToast(message, type = 'info') {
    // Remove toast anterior se existir
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // Cria novo toast
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${getToastIcon(type)}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    // Mostra toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    // Remove toast após 3 segundos
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }, 3000);
}

function getToastIcon(type) {
    const icons = {
        'success': 'fa-check-circle',
        'error': 'fa-exclamation-circle',
        'info': 'fa-info-circle',
        'warning': 'fa-exclamation-triangle'
    };

    return icons[type] || icons['info'];
}

// === UTILITÁRIOS ===

// Formata preço para exibição
function formatPrice(price) {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
}

// Debounce para otimizar eventos de scroll
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// === EVENTOS GLOBAIS ===

// Fecha carrinho ao clicar fora dele
document.addEventListener('click', function (e) {
    const cartContainer = document.getElementById('cart-container');
    const cartButton = document.getElementById('cart-float-btn');

    if (isCartOpen &&
        !cartContainer.contains(e.target) &&
        !cartButton.contains(e.target)) {
        toggleCart();
    }
});

// Fecha menu mobile ao clicar fora dele
document.addEventListener('click', function (e) {
    const navMenu = document.getElementById('nav-menu');
    const mobileMenu = document.getElementById('mobile-menu');

    if (navMenu && mobileMenu &&
        navMenu.classList.contains('active') &&
        !navMenu.contains(e.target) &&
        !mobileMenu.contains(e.target)) {
        closeMobileMenu();
    }
});

// Teclado shortcuts
document.addEventListener('keydown', function (e) {
    // ESC fecha carrinho ou menu mobile
    if (e.key === 'Escape') {
        if (isCartOpen) {
            toggleCart();
        } else {
            closeMobileMenu();
        }
    }
});

// === FUNÇÕES DE INICIALIZAÇÃO ESPECÍFICAS ===

// Animações de entrada da página
function initPageAnimations() {
    const heroContent = document.querySelector('.hero-content');
    const heroImage = document.querySelector('.hero-image');

    if (heroContent) {
        heroContent.style.opacity = '0';
        heroContent.style.transform = 'translateY(50px)';

        setTimeout(() => {
            heroContent.style.transition = 'opacity 1s ease, transform 1s ease';
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
        }, 300);
    }

    if (heroImage) {
        heroImage.style.opacity = '0';
        heroImage.style.transform = 'translateX(50px)';

        setTimeout(() => {
            heroImage.style.transition = 'opacity 1s ease, transform 1s ease';
            heroImage.style.opacity = '1';
            heroImage.style.transform = 'translateX(0)';
        }, 600);
    }
}

// Inicializa animações quando a página carrega
window.addEventListener('load', function () {
    initPageAnimations();
});

