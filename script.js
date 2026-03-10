// State management
let wallpapers = [];
let filteredWallpapers = [];
let selectedCategory = "All";
let searchQuery = "";

// DOM Elements
const wallpaperGrid = document.getElementById('wallpaper-grid');
const loadingState = document.getElementById('loading-state');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const categoryFilters = document.getElementById('category-filters');
const clearFiltersBtn = document.getElementById('clear-filters');
const previewModal = document.getElementById('preview-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalImg = document.getElementById('modal-img');
const modalTitle = document.getElementById('modal-title');
const modalCategory = document.getElementById('modal-category');
const modalDownload = document.getElementById('modal-download');
const heroTitle = document.getElementById('hero-title');
const heroDesc = document.getElementById('hero-desc');

// Initialize
async function init() {
    // Animate hero
    setTimeout(() => heroTitle.classList.add('visible'), 100);
    setTimeout(() => heroDesc.classList.add('visible'), 200);

    await fetchWallpapers();
    renderCategories();
    renderWallpapers();
    
    // Initialize Lucide icons
    lucide.createIcons();
}

// Fetch wallpapers from API
async function fetchWallpapers() {
    try {
        const response = await fetch('/api/wallpapers');
        wallpapers = await response.json();
        filteredWallpapers = [...wallpapers];
    } catch (error) {
        console.error('Error fetching wallpapers:', error);
    } finally {
        loadingState.classList.add('hidden');
        wallpaperGrid.classList.remove('hidden');
    }
}

// Render category filter buttons
function renderCategories() {
    const cats = new Set(wallpapers.map(w => w.category));
    const categories = ["All", ...Array.from(cats)].sort();

    categoryFilters.innerHTML = categories.map(cat => `
        <button 
            class="category-btn px-6 py-4 rounded-2xl border transition-all whitespace-nowrap text-sm font-medium ${
                selectedCategory === cat 
                ? "bg-emerald-500 border-emerald-500 text-black" 
                : "bg-white/5 border-white/10 text-white/60 hover:border-white/20 hover:text-white"
            }"
            data-category="${cat}"
        >
            ${cat}
        </button>
    `).join('');

    // Add click listeners
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedCategory = btn.dataset.category;
            updateFilters();
        });
    });
}

// Render wallpaper grid
function renderWallpapers() {
    if (filteredWallpapers.length === 0) {
        wallpaperGrid.classList.add('hidden');
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');
    wallpaperGrid.classList.remove('hidden');

    wallpaperGrid.innerHTML = filteredWallpapers.map((w, index) => `
        <div class="wallpaper-card group relative aspect-[16/10] rounded-3xl overflow-hidden bg-white/5 border border-white/5 hover:border-emerald-500/30 transition-all shadow-2xl fade-in" style="animation-delay: ${index * 0.05}s">
            <img 
                src="${w.url}" 
                alt="${w.name}"
                loading="lazy"
                class="w-full h-full object-cover"
            >
            
            <!-- Overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <div class="flex items-end justify-between">
                    <div>
                        <p class="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">
                            ${w.category}
                        </p>
                        <h3 class="text-lg font-semibold leading-tight capitalize">
                            ${w.name}
                        </h3>
                    </div>
                    <div class="flex gap-2">
                        <button 
                            class="preview-btn p-3 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-colors"
                            data-id="${w.id}"
                            title="Preview"
                        >
                            <i data-lucide="maximize-2" class="w-5 h-5"></i>
                        </button>
                        <a 
                            href="${w.url}" 
                            download="${w.filename}"
                            class="p-3 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 transition-colors"
                            title="Download"
                        >
                            <i data-lucide="download" class="w-5 h-5"></i>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    // Re-initialize Lucide icons for new elements
    lucide.createIcons();

    // Add preview listeners
    document.querySelectorAll('.preview-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const wallpaper = wallpapers.find(w => w.id === btn.dataset.id);
            openPreview(wallpaper);
        });
    });
}

// Filter logic
function updateFilters() {
    filteredWallpapers = wallpapers.filter(w => {
        const matchesSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             w.category.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === "All" || w.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    renderCategories();
    renderWallpapers();
}

// Modal logic
function openPreview(wallpaper) {
    modalImg.src = wallpaper.url;
    modalImg.alt = wallpaper.name;
    modalTitle.textContent = wallpaper.name;
    modalCategory.textContent = wallpaper.category;
    modalDownload.href = wallpaper.url;
    modalDownload.setAttribute('download', wallpaper.filename);

    previewModal.classList.remove('hidden');
    setTimeout(() => previewModal.classList.add('visible'), 10);
    document.body.style.overflow = 'hidden';
}

function closePreview() {
    previewModal.classList.remove('visible');
    setTimeout(() => previewModal.classList.add('hidden'), 300);
    document.body.style.overflow = '';
}

// Event Listeners
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    updateFilters();
});

clearFiltersBtn.addEventListener('click', () => {
    searchQuery = "";
    selectedCategory = "All";
    searchInput.value = "";
    updateFilters();
});

closeModalBtn.addEventListener('click', closePreview);

previewModal.addEventListener('click', (e) => {
    if (e.target === previewModal) closePreview();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePreview();
});

// Start the app
init();
