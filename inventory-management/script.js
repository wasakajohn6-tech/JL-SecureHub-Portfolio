const { createClient } = window.supabase;

const supabaseClient = createClient(
    "https://badwqfjjbsapnvjjsbka.supabase.co",
    "sb_publishable_hVi8WW_nl_TLPhPmes_rKg_QE4t0aw9"
);

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const authMessage = document.getElementById("authMessage");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");

const showSignup = document.getElementById("showSignup");
const showLogin = document.getElementById("showLogin");

const userEmail = document.getElementById("userEmail");
const logoutBtn = document.getElementById("logoutBtn");

const addProductBtn = document.getElementById("addProductBtn");
const productModal = document.getElementById("productModal");
const productForm = document.getElementById("productForm");
const closeModal = document.getElementById("closeModal");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const category = document.getElementById("category");
const price = document.getElementById("price");
const quantity = document.getElementById("quantity");
const minimumStock = document.getElementById("minimumStock");
const modalTitle = document.getElementById("modalTitle");

const productTable = document.getElementById("productTable");
const searchInput = document.getElementById("searchInput");

const totalProducts = document.getElementById("totalProducts");
const totalStock = document.getElementById("totalStock");
const lowStock = document.getElementById("lowStock");
const inventoryValue = document.getElementById("inventoryValue");

let products = [];
let currentUser = null;
let loadingProducts = false;

document.getElementById("year").textContent = new Date().getFullYear();

function showAuthMessage(message, type = "error") {
    authMessage.textContent = message;
    authMessage.className = `auth-message show ${type}`;
}

function showLoginScreen() {
    authSection.hidden = false;
    appSection.hidden = true;
    loginForm.hidden = false;
    signupForm.hidden = true;
    authMessage.textContent = "";
    authMessage.className = "auth-message";
}

function showSignupScreen() {
    loginForm.hidden = true;
    signupForm.hidden = false;
    authMessage.textContent = "";
    authMessage.className = "auth-message";
}

function showDashboard() {
    authSection.hidden = true;
    appSection.hidden = false;
    userEmail.textContent = currentUser.email || "";
}

showSignup.addEventListener("click", () => {
    showSignupScreen();
});

showLogin.addEventListener("click", () => {
    showLoginScreen();
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    showAuthMessage("Signing in...", "success");

    const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        showAuthMessage(error.message);
    }
});

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = signupEmail.value.trim();
    const password = signupPassword.value;

    if (password.length < 6) {
        showAuthMessage("Password must contain at least 6 characters.");
        return;
    }

    showAuthMessage("Creating your account...", "success");

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo:
                "https://wasakajohn6-tech.github.io/JL-SecureHub-Portfolio/inventory-management/"
        }
    });

    if (error) {
        showAuthMessage(error.message);
        return;
    }

    if (data.session) {
        showAuthMessage("Account created successfully.", "success");
    } else {
        showAuthMessage(
            "Account created. Check your email and confirm your account before signing in.",
            "success"
        );
    }

    signupForm.reset();
});

logoutBtn.addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
    }
});

async function loadProducts() {
    if (!currentUser || loadingProducts) return;

    loadingProducts = true;
    productTable.innerHTML =
        '<tr><td colspan="6">Loading products...</td></tr>';

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    loadingProducts = false;

    if (error) {
        productTable.innerHTML =
            `<tr><td colspan="6">Could not load products: ${escapeHTML(error.message)}</td></tr>`;
        return;
    }

    products = (data || []).map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        price: Number(item.price),
        quantity: Number(item.quantity),
        minimumStock: Number(item.minimum_stock)
    }));

    displayProducts();
    updateStats();
}

function formatKES(value) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        maximumFractionDigits: 2
    }).format(value);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function getStatus(product) {
    if (product.quantity === 0) {
        return "Out of Stock";
    }

    if (product.quantity <= product.minimumStock) {
        return "Low Stock";
    }

    return "In Stock";
}

function displayProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );

    if (filteredProducts.length === 0) {
        productTable.innerHTML =
            '<tr><td colspan="6">No products found.</td></tr>';
        return;
    }

    productTable.innerHTML = filteredProducts.map((product) => {
        const status = getStatus(product);
        const statusClass = status.toLowerCase().replaceAll(" ", "-");

        return `
            <tr>
                <td>${escapeHTML(product.name)}</td>
                <td>${escapeHTML(product.category)}</td>
                <td>${formatKES(product.price)}</td>
                <td>${product.quantity}</td>
                <td>
                    <span class="status-badge ${statusClass}">
                        ${status}
                    </span>
                </td>
                <td>
                    <button class="edit-btn"
                        data-action="edit"
                        data-id="${escapeHTML(product.id)}">
                        Edit
                    </button>
                    <button class="delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(product.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function updateStats() {
    totalProducts.textContent = products.length;

    totalStock.textContent = products.reduce(
        (sum, product) => sum + product.quantity,
        0
    );

    lowStock.textContent = products.filter(
        (product) =>
            product.quantity > 0 &&
            product.quantity <= product.minimumStock
    ).length;

    const value = products.reduce(
        (sum, product) =>
            sum + product.price * product.quantity,
        0
    );

    inventoryValue.textContent = formatKES(value);
}

function openModal() {
    productModal.classList.add("active");
}

function hideModal() {
    productModal.classList.remove("active");
    productForm.reset();
    productId.value = "";
    minimumStock.value = 5;
    modalTitle.textContent = "Add New Product";
}

addProductBtn.addEventListener("click", () => {
    hideModal();
    modalTitle.textContent = "Add New Product";
    openModal();
});

closeModal.addEventListener("click", hideModal);

productModal.addEventListener("click", (event) => {
    if (event.target === productModal) {
        hideModal();
    }
});

searchInput.addEventListener("input", displayProducts);

productTable.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        editProduct(id);
    }

    if (action === "delete") {
        await deleteProduct(id);
    }
});

function editProduct(id) {
    const product = products.find((item) => item.id === id);

    if (!product) return;

    productId.value = product.id;
    productName.value = product.name;
    category.value = product.category;
    price.value = product.price;
    quantity.value = product.quantity;
    minimumStock.value = product.minimumStock;

    modalTitle.textContent = "Edit Product";
    openModal();
}

async function deleteProduct(id) {
    const product = products.find((item) => item.id === id);

    if (!product) return;

    if (!confirm(`Are you sure you want to delete ${product.name}?`)) {
        return;
    }

    const { error } = await supabaseClient
        .from("products")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Could not delete product: " + error.message);
        return;
    }

    await loadProducts();
}

productForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
        alert("Please sign in first.");
        return;
    }

    const name = productName.value.trim();
    const productCategory = category.value.trim();
    const productPrice = Number(price.value);
    const productQuantity = Number(quantity.value);
    const minStock = Number(minimumStock.value);

    if (!name || !productCategory) {
        alert("Please enter the product name and category.");
        return;
    }

    if (!Number.isFinite(productPrice) || productPrice <= 0) {
        alert("Enter a valid price greater than zero.");
        return;
    }

    if (
        !Number.isInteger(productQuantity) ||
        productQuantity < 0 ||
        !Number.isInteger(minStock) ||
        minStock < 0
    ) {
        alert("Quantity and minimum stock must be whole numbers of zero or more.");
        return;
    }

    const id = productId.value;

    const productData = {
        name,
        category: productCategory,
        price: productPrice,
        quantity: productQuantity,
        minimum_stock: minStock
    };

    const saveButton = productForm.querySelector(".save-btn");
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    let result;

    if (id) {
        result = await supabaseClient
            .from("products")
            .update(productData)
            .eq("id", id);
    } else {
        result = await supabaseClient
            .from("products")
            .insert({
                ...productData,
                user_id: currentUser.id
            });
    }

    saveButton.disabled = false;
    saveButton.textContent = "Save Product";

    if (result.error) {
        alert("Could not save product: " + result.error.message);
        return;
    }

    hideModal();
    await loadProducts();
});

async function handleSession(session) {
    const nextUser = session?.user || null;
    const previousUserId = currentUser?.id || null;
    const nextUserId = nextUser?.id || null;

    currentUser = nextUser;

    if (!currentUser) {
        products = [];
        updateStats();
        showLoginScreen();
        productTable.innerHTML =
            '<tr><td colspan="6">Please sign in to view your inventory.</td></tr>';
        return;
    }

    showDashboard();

    if (previousUserId !== nextUserId) {
        await loadProducts();
    }
}

async function initializeApp() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        showAuthMessage(error.message);
        return;
    }

    await handleSession(data.session);

    supabaseClient.auth.onAuthStateChange((event, session) => {
        const nextUserId = session?.user?.id || null;
        const currentUserId = currentUser?.id || null;

        if (event === "SIGNED_OUT" || nextUserId !== currentUserId) {
            setTimeout(() => {
                handleSession(session);
            }, 0);
        }
    });
}

initializeApp();
