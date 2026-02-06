console.log("✅ panier.js chargé avec succès !");

// Récupérer le panier depuis le localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];
console.log("Panier initial:", cart);

// Mettre à jour le badge du panier
function updateCartBadge() {
    let count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById("cart-count");
    if (badge) {
        badge.innerText = count;
    }
}

// Ajouter un produit au panier
function addToCart(name, price) {
    price = Number(parseFloat(price) || 0);
    console.log("Ajout au panier:", name, price);
    
    const existing = cart.find(item => item.name === name);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ name: name, price: price, quantity: 1 });
    }
    
    // Sauvegarder dans localStorage
    localStorage.setItem("cart", JSON.stringify(cart));
    
    // Mettre à jour le badge du panier
    updateCartBadge();
    
    // Afficher une notification (toast Bootstrap)
    showAddToast(name + " ajouté au panier !");
}

// Afficher un toast Bootstrap (crée le container si nécessaire)
function showAddToast(message) {
    try {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.style.position = 'fixed';
            container.style.top = '1rem';
            container.style.right = '1rem';
            container.style.zIndex = 10800;
            document.body.appendChild(container);
        }

        const toastEl = document.createElement('div');
        toastEl.className = 'toast align-items-center text-bg-success border-0';
        toastEl.setAttribute('role', 'alert');
        toastEl.setAttribute('aria-live', 'assertive');
        toastEl.setAttribute('aria-atomic', 'true');
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;

        container.appendChild(toastEl);
        const bsToast = new bootstrap.Toast(toastEl, { delay: 2000 });
        bsToast.show();
        toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    } catch (err) {
        // si Bootstrap manquant, fallback à alert
        alert(message);
    }
}

// Initialiser le panier
function initCart() {
    console.log("🔧 Tentative d'initialisation du panier");
    
    const buttons = document.querySelectorAll(".add-to-cart");
    console.log("🔍 Nombre de boutons trouvés:", buttons.length);
    
    if (buttons.length === 0) {
        console.log("⚠️ Aucun bouton trouvé, nouvelle tentative dans 500ms");
        setTimeout(initCart, 500);
        return;
    }
    
    // Ajouter au panier
    buttons.forEach((btn, index) => {
        console.log("✅ Bouton " + index + " trouvé, ajout du listener");
        
        btn.addEventListener("click", function(e) {
            e.preventDefault();
            
            const name = this.getAttribute("data-name");
            const price = parseFloat(this.getAttribute("data-price")) || 0;
            
            console.log("🛒 Produit cliqué:", name, price);
            
            addToCart(name, price);
        });
    });

    // Initialiser le badge au chargement
    updateCartBadge();
    console.log("Panier actuel:", cart);
}

// Attendre que le DOM soit complètement chargé
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCart);
} else {
    initCart();
}
