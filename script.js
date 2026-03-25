(() => {
  const ITEMS_PER_PAGE = 12;
  let currentLayout = "4";
  let activeFloorType = null;
  let activeColour = null;
  let visibleCount = ITEMS_PER_PAGE;

  // Derive filter options from data
  function getCollections() {
    const map = {};
    PRODUCTS.forEach(p => {
      map[p.collection] = (map[p.collection] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }

  function getColours(forCollection) {
    const order = ["Light", "Natural", "Blonde", "Brown", "Dark", "Grey"];
    const map = {};
    PRODUCTS.forEach(p => {
      if (forCollection && p.collection !== forCollection) return;
      map[p.colour] = (map[p.colour] || 0) + 1;
    });
    return order.filter(c => map[c]).map(c => [c, map[c]]);
  }

  function getCollectionsFiltered(forColour) {
    const map = {};
    PRODUCTS.forEach(p => {
      if (forColour && p.colour !== forColour) return;
      map[p.collection] = (map[p.collection] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }

  function getFilteredProducts() {
    return PRODUCTS.filter(p => {
      if (activeFloorType && p.collection !== activeFloorType) return false;
      if (activeColour && p.colour !== activeColour) return false;
      return true;
    });
  }

  // Render filter sidebar
  function renderFilters() {
    const floorContainer = document.getElementById("floorTypeFilters");
    const colourContainer = document.getElementById("colourFilters");

    // Floor Types (counts filtered by active colour)
    const collections = activeColour ? getCollectionsFiltered(activeColour) : getCollections();
    const allCollections = getCollections();
    floorContainer.innerHTML = allCollections.map(([name]) => {
      const entry = collections.find(c => c[0] === name);
      const count = entry ? entry[1] : 0;
      return `
      <div class="filter-option${activeFloorType === name ? " active" : ""}" data-filter="floor" data-value="${name}">
        <div class="filter-option-left">
          <div class="filter-radio"></div>
          <span class="filter-label">${name}</span>
        </div>
        <span class="filter-count">${count}</span>
      </div>
    `;}).join("");

    // Colours (counts filtered by active floor type)
    const colours = getColours(activeFloorType);
    colourContainer.innerHTML = colours.map(([name, count]) => `
      <div class="filter-option${activeColour === name ? " active" : ""}" data-filter="colour" data-value="${name}">
        <div class="filter-option-left">
          <div class="filter-radio"></div>
          <span class="filter-label">${name}</span>
        </div>
        <span class="filter-count">${count}</span>
      </div>
    `).join("");

    // Bind click events
    floorContainer.querySelectorAll(".filter-option").forEach(el => {
      el.addEventListener("click", () => {
        const val = el.dataset.value;
        activeFloorType = activeFloorType === val ? null : val;
        visibleCount = ITEMS_PER_PAGE;
        renderFilters();
        renderGrid();
      });
    });

    colourContainer.querySelectorAll(".filter-option").forEach(el => {
      el.addEventListener("click", () => {
        const val = el.dataset.value;
        activeColour = activeColour === val ? null : val;
        visibleCount = ITEMS_PER_PAGE;
        renderFilters();
        renderGrid();
      });
    });
  }

  // Render product grid
  function renderGrid() {
    const grid = document.getElementById("productGrid");
    const filtered = getFilteredProducts();
    const visible = filtered.slice(0, visibleCount);

    grid.innerHTML = visible.map(p => `
      <div class="product-card">
        <div class="product-card-image">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
        </div>
        <div class="product-card-info">
          <div class="product-collection">${p.collection}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-type">Timber Flooring</div>
        </div>
      </div>
    `).join("");

    // Update count
    document.getElementById("productCount").textContent =
      `Showing ${visible.length} of ${filtered.length} products`;

    // Update mobile count
    const mobileCount = document.getElementById("mobileResultsNumber");
    if (mobileCount) mobileCount.textContent = filtered.length;

    // Load more
    const wrapper = document.getElementById("loadMoreWrapper");
    wrapper.style.display = visible.length < filtered.length ? "block" : "none";
  }

  // Layout toggle
  function initLayout() {
    const btns = document.querySelectorAll(".layout-btn");
    const grid = document.getElementById("productGrid");

    btns.forEach(btn => {
      btn.addEventListener("click", () => {
        btns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const cols = btn.dataset.cols;
        currentLayout = cols;
        grid.className = "product-grid cols-" + cols;
      });
    });
  }

  function initFiltersToggle() {
    const sidebar = document.getElementById("filtersSidebar");
    const overlay = document.getElementById("mobileOverlay");
    const mobileOpenBtn = document.getElementById("mobileFiltersBtn");
    const desktopToggleBtn = document.getElementById("desktopFiltersBtn");
    const closeBtn = document.getElementById("mobileCloseBtn");

    function isMobile() {
      return window.innerWidth <= 768;
    }

    function openFilters() {
      if (isMobile()) {
        sidebar.classList.add("open");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";
      } else {
        sidebar.classList.remove("sidebar-hidden");
      }
    }

    function closeFilters() {
      if (isMobile()) {
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      } else {
        sidebar.classList.add("sidebar-hidden");
      }
    }

    function toggleFilters() {
      if (isMobile()) {
        openFilters();
      } else {
        sidebar.classList.toggle("sidebar-hidden");
      }
    }

    if (mobileOpenBtn) mobileOpenBtn.addEventListener("click", openFilters);
    if (desktopToggleBtn) desktopToggleBtn.addEventListener("click", toggleFilters);
    if (closeBtn) closeBtn.addEventListener("click", closeFilters);
    if (overlay) overlay.addEventListener("click", closeFilters);
  }

  // Load more
  function initLoadMore() {
    document.getElementById("loadMoreBtn").addEventListener("click", () => {
      visibleCount += ITEMS_PER_PAGE;
      renderGrid();
    });
  }

  // Search
  function initSearch() {
    const select = document.getElementById("searchBy");
    select.addEventListener("change", () => {
      // Re-sort products based on search criteria
      const by = select.value;
      if (by === "name") {
        PRODUCTS.sort((a, b) => a.name.localeCompare(b.name));
      } else if (by === "type") {
        PRODUCTS.sort((a, b) => a.collection.localeCompare(b.collection) || a.name.localeCompare(b.name));
      } else if (by === "colour") {
        PRODUCTS.sort((a, b) => a.colour.localeCompare(b.colour) || a.name.localeCompare(b.name));
      }
      renderGrid();
    });
  }

  // Modal
  function initModal() {
    const overlay = document.getElementById("modalOverlay");
    const closeBtn = document.getElementById("modalClose");

    function openModal(product) {
      document.getElementById("modalImage").innerHTML =
        `<img src="${product.image}" alt="${product.name}">`;
      document.getElementById("modalCollection").textContent = product.collection;
      document.getElementById("modalName").textContent = product.name;
      document.getElementById("modalColour").textContent = "Colour: " + product.colour;
      overlay.classList.add("active");
      document.body.style.overflow = "hidden";
    }

    function closeModal() {
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    }

    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", function(e) {
      if (e.target === overlay) closeModal();
    });

    // Delegate click on product cards
    document.getElementById("productGrid").addEventListener("click", function(e) {
      const card = e.target.closest(".product-card");
      if (!card) return;
      const idx = Array.from(card.parentNode.children).indexOf(card);
      const filtered = getFilteredProducts();
      const visible = filtered.slice(0, visibleCount);
      if (visible[idx]) openModal(visible[idx]);
    });
  }

  // Init
  function init() {
    PRODUCTS.sort((a, b) => a.collection.localeCompare(b.collection) || a.name.localeCompare(b.name));
    renderFilters();
    renderGrid();
    initLayout();
    initFiltersToggle();
    initLoadMore();
    initSearch();
    initModal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
