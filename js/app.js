const STORAGE_KEY = 'community_lost_found_items';

const defaultItems = [
  {
    id: '1',
    type: 'lost',
    title: 'Car Keys (Honda)',
    category: 'Keys',
    location: 'Central Park Gate 2',
    date: '2026-12-20',
    description: 'Black keychain with 2 house keys and a Honda fob.',
    contact: 'demo@example.com',
    image: '',
    returned: false
  },
  {
    id: '2',
    type: 'found',
    title: 'Blue Backpack',
    category: 'Bags',
    location: 'Community Library',
    date: '2026-12-19',
    description: 'Found near the reading table. Contains notebooks and a water bottle.',
    contact: 'finder@example.com',
    image: '',
    returned: false
  },
  {
    id: '3',
    type: 'lost',
    title: 'Wireless Earbuds',
    category: 'Electronics',
    location: 'Metro Station Platform 1',
    date: '2026-12-18',
    description: 'White charging case with a small scratch on the lid.',
    contact: 'owner@example.com',
    image: '',
    returned: false
  }
];

let items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultItems;
let activeTypeFilter = 'all';
let activeCategoryFilter = 'all';
let searchQuery = '';
let selectedItemId = null;

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderItems() {
  const grid = document.getElementById('itemsGrid');
  const filtered = items.filter((item) => {
    const matchesType = activeTypeFilter === 'all' || item.type === activeTypeFilter;
    const matchesCategory = activeCategoryFilter === 'all' || item.category === activeCategoryFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesType && matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
        No matching items found. Try adjusting your filters or post a new report.
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const isLost = item.type === 'lost';
      const badgeColor = item.returned
        ? 'bg-slate-600'
        : isLost
        ? 'bg-red-600'
        : 'bg-emerald-600';
      const badgeText = item.returned ? 'RETURNED' : isLost ? 'LOST' : 'FOUND';
      const bgClass = isLost ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-600';

      const mediaHtml = item.image
        ? `<img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover" />`
        : `<span class="text-sm font-medium">${item.category} Photo</span>`;

      return `
        <article class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition ${item.returned ? 'opacity-70' : ''}">
          <div class="h-40 ${bgClass} flex items-center justify-center relative overflow-hidden">
            ${mediaHtml}
            <span class="absolute top-3 left-3 ${badgeColor} text-white text-xs font-semibold px-2.5 py-0.5 rounded-full">
              ${badgeText}
            </span>
          </div>
          <div class="p-4">
            <div class="flex items-start justify-between gap-2 mb-1">
              <h2 class="font-semibold text-base">${item.title}</h2>
              <span class="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded shrink-0">${item.category}</span>
            </div>
            <p class="text-xs text-slate-500 mb-3">${item.location} • ${item.date}</p>
            <button onclick="openDetailsModal('${item.id}')"
              class="w-full py-1.5 text-sm font-medium border border-indigo-600 text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
              View / Claim
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

// Modals
function openReportModal(type) {
  document.getElementById('reportType').value = type;
  document.getElementById('reportModalTitle').textContent =
    type === 'lost' ? 'Report Lost Item' : 'Report Found Item';
  document.getElementById('reportModal').classList.remove('hidden');
}

function closeReportModal() {
  document.getElementById('reportModal').classList.add('hidden');
  document.getElementById('reportForm').reset();
}

function openDetailsModal(id) {
  const item = items.find((i) => i.id === id);
  if (!item) return;
  selectedItemId = id;

  const badge = document.getElementById('detailBadge');
  badge.textContent = item.returned ? 'RETURNED' : item.type.toUpperCase();
  badge.className = `text-xs font-semibold px-2.5 py-0.5 rounded-full text-white ${
    item.returned ? 'bg-slate-600' : item.type === 'lost' ? 'bg-red-600' : 'bg-emerald-600'
  }`;

  document.getElementById('detailTitle').textContent = item.title;
  document.getElementById('detailMeta').textContent = `${item.category} • ${item.location} • ${item.date}`;
  document.getElementById('detailDesc').textContent = item.description || 'No extra description provided.';
  document.getElementById('detailContact').textContent = item.contact;

  const returnBtn = document.getElementById('markReturnedBtn');
  returnBtn.textContent = item.returned ? 'Reopen Item' : 'Mark as Returned';

  document.getElementById('detailsModal').classList.remove('hidden');
}

function closeDetailsModal() {
  document.getElementById('detailsModal').classList.add('hidden');
  selectedItemId = null;
}

function toggleReturned() {
  const item = items.find((i) => i.id === selectedItemId);
  if (!item) return;
  item.returned = !item.returned;
  saveItems();
  renderItems();
  closeDetailsModal();
}

// Form Submit
document.getElementById('reportForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const type = document.getElementById('reportType').value;
  const title = document.getElementById('itemTitle').value.trim();
  const category = document.getElementById('itemCategory').value;
  const date = document.getElementById('itemDate').value;
  const location = document.getElementById('itemLocation').value.trim();
  const description = document.getElementById('itemDescription').value.trim();
  const contact = document.getElementById('itemContact').value.trim();
  const fileInput = document.getElementById('itemImage');

  const createAndSave = (imageData) => {
    items.unshift({
      id: Date.now().toString(),
      type,
      title,
      category,
      location,
      date,
      description,
      contact,
      image: imageData,
      returned: false
    });
    saveItems();
    renderItems();
    closeReportModal();
  };

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = (ev) => createAndSave(ev.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    createAndSave('');
  }
});

// Filters & Search
document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTypeFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach((b) => {
      b.className =
        'filter-btn px-3 py-1.5 text-sm font-medium rounded-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-100';
    });
    btn.className = 'filter-btn px-3 py-1.5 text-sm font-medium rounded-full bg-slate-900 text-white';
    renderItems();
  });
});

document.getElementById('categoryFilter').addEventListener('change', (e) => {
  activeCategoryFilter = e.target.value;
  renderItems();
});

document.getElementById('searchInput').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderItems();
});

// Initial render
renderItems();