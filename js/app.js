// ==========================================
// Community Lost & Found - Full Working Flow
// 1. Report Lost/Found item -> shows on page
// 2. Any other tab clicks "I Found This" -> enters finder contact
// 3. Card updates with finder contact & syncs across tabs
// ==========================================

const STORAGE_KEY = 'community_lost_found_items_v2';

// Sample starter items (only loaded if storage is empty)
const DEFAULT_ITEMS = [
  {
    id: 'demo-1',
    type: 'lost',
    title: 'Blue Backpack',
    category: 'Bags',
    location: 'Community Library',
    date: '2026-12-19',
    description: 'Navy blue backpack with a small keychain on the zipper.',
    contact: '9876543210',
    image: '',
    status: 'open', // 'open' | 'found_reported' | 'returned'
    finder: null,
    createdAt: Date.now() - 3600 * 1000
  }
];

let items = loadItems();
let currentFilter = 'all';
let searchQuery = '';

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ITEMS));
      return [...DEFAULT_ITEMS];
    }
    return JSON.parse(raw);
  } catch (e) {
    return [...DEFAULT_ITEMS];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Listen for updates from ANY OTHER TAB in the same browser
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) {
    items = loadItems();
    renderItems();
  }
});

// Create the "I Found This" modal dynamically so it works with your existing index.html
function ensureFinderModal() {
  if (document.getElementById('finderModal')) return;

  const modalHTML = `
    <div id="finderModal" class="fixed inset-0 bg-black/60 hidden items-center justify-center p-4 z-50">
      <div class="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-bold text-gray-900">I Found This Item</h3>
          <button type="button" id="closeFinderModal" class="text-gray-500 hover:text-gray-800 text-2xl leading-none">&times;</button>
        </div>
        <p id="finderItemTitle" class="text-sm font-medium text-indigo-700 mb-4"></p>
        <form id="finderForm" class="space-y-3">
          <input type="hidden" id="finderItemId" />
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Your Name *</label>
            <input type="text" id="finderName" required placeholder="e.g., Rahul Sharma"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Your Contact (Phone / Email) *</label>
            <input type="text" id="finderContact" required placeholder="e.g., 9876543210"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Where did you find it / Note</label>
            <textarea id="finderNote" rows="2" placeholder="e.g., Found near the 2nd floor reading table"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
          </div>
          <button type="submit"
            class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition">
            Submit Finder Details
          </button>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('finderModal');
  document.getElementById('closeFinderModal').addEventListener('click', () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  });

  document.getElementById('finderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('finderItemId').value;
    const name = document.getElementById('finderName').value.trim();
    const contact = document.getElementById('finderContact').value.trim();
    const note = document.getElementById('finderNote').value.trim();

    const target = items.find((item) => item.id === id);
    if (!target) return;

    target.status = 'found_reported';
    target.finder = {
      name,
      contact,
      note,
      reportedAt: new Date().toLocaleString()
    };

    saveItems();
    renderItems();

    e.target.reset();
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  });
}

window.openFinderModal = function (id) {
  ensureFinderModal();
  const target = items.find((item) => item.id === id);
  if (!target) return;

  document.getElementById('finderItemId').value = id;
  document.getElementById('finderItemTitle').textContent = `Item: ${target.title}`;
  const modal = document.getElementById('finderModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.markAsReturned = function (id) {
  const target = items.find((item) => item.id === id);
  if (!target) return;
  target.status = 'returned';
  saveItems();
  renderItems();
};

function renderItems() {
  const container =
    document.getElementById('itemsGrid') ||
    document.getElementById('itemsList') ||
    document.querySelector('[data-items-container]');
  if (!container) return;

  const filtered = items.filter((item) => {
    const matchesFilter =
      currentFilter === 'all' ||
      (currentFilter === 'lost' && item.type === 'lost') ||
      (currentFilter === 'found' && item.type === 'found') ||
      (currentFilter === 'returned' && item.status === 'returned');

    const text = `${item.title} ${item.category} ${item.location} ${item.description}`.toLowerCase();
    const matchesSearch = !searchQuery || text.includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="col-span-full text-center text-gray-500 py-10">No matching items found.</div>`;
    return;
  }

  container.innerHTML = filtered
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((item) => {
      const badgeClass =
        item.status === 'returned'
          ? 'bg-gray-200 text-gray-700'
          : item.status === 'found_reported'
          ? 'bg-amber-100 text-amber-800'
          : item.type === 'lost'
          ? 'bg-red-100 text-red-700'
          : 'bg-emerald-100 text-emerald-700';

      const badgeLabel =
        item.status === 'returned'
          ? 'Returned'
          : item.status === 'found_reported'
          ? 'Finder Contacted'
          : item.type === 'lost'
          ? 'Lost'
          : 'Found';

      const finderBlock = item.finder
        ? `
          <div class="mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
            <div class="font-semibold">Finder Details Submitted:</div>
            <div><strong>Name:</strong> ${escapeHtml(item.finder.name)}</div>
            <div><strong>Contact:</strong> ${escapeHtml(item.finder.contact)}</div>
            ${item.finder.note ? `<div><strong>Note:</strong> ${escapeHtml(item.finder.note)}</div>` : ''}
          </div>
        `
        : '';

      const actions =
        item.status === 'returned'
          ? `<span class="text-xs font-medium text-gray-500">Closed / Returned</span>`
          : `
            <div class="flex flex-wrap gap-2 mt-3">
              ${
                item.type === 'lost' && item.status === 'open'
                  ? `<button onclick="openFinderModal('${item.id}')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition">I Found This</button>`
                  : ''
              }
              <button onclick="markAsReturned('${item.id}')" class="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition">Mark as Returned</button>
            </div>
          `;

      return `
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          ${item.image ? `<img src="${item.image}" alt="${escapeHtml(item.title)}" class="w-full h-44 object-cover" />` : ''}
          <div class="p-4 flex flex-col flex-1">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-bold text-gray-900">${escapeHtml(item.title)}</h3>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${badgeClass}">${badgeLabel}</span>
            </div>
            <p class="text-xs text-gray-500 mt-1">${escapeHtml(item.category)} • ${escapeHtml(item.location)} • ${escapeHtml(item.date)}</p>
            ${item.description ? `<p class="text-sm text-gray-700 mt-2">${escapeHtml(item.description)}</p>` : ''}
            <p class="text-xs text-gray-600 mt-2"><strong>Owner Contact:</strong> ${escapeHtml(item.contact)}</p>
            ${finderBlock}
            <div class="mt-auto">${actions}</div>
          </div>
        </div>
      `;
    })
    .join('');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Wire up your existing Report Form, Search, and Filters when page loads
document.addEventListener('DOMContentLoaded', () => {
  ensureFinderModal();
  renderItems();

  const searchInput = document.getElementById('searchInput') || document.querySelector('input[type="search"]');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderItems();
    });
  }

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.getAttribute('data-filter') || 'all';
      renderItems();
    });
  });

  const reportForm = document.getElementById('reportForm') || document.querySelector('form');
  if (reportForm) {
    reportForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const getVal = (id, fallbackSel) => {
        const el = document.getElementById(id) || (fallbackSel ? reportForm.querySelector(fallbackSel) : null);
        return el ? el.value.trim() : '';
      };

      const title = getVal('itemName', 'input[type="text"]');
      const category = getVal('itemCategory', 'select') || 'Other';
      const date = getVal('itemDate', 'input[type="date"]') || new Date().toISOString().split('T')[0];
      const location = getVal('itemLocation') || 'Campus';
      const description = getVal('itemDescription', 'textarea');
      const contact = getVal('itemContact');
      const typeInput = document.getElementById('itemType');
      const type = typeInput ? typeInput.value : 'lost';

      const fileInput = reportForm.querySelector('input[type="file"]');
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;

      const addItem = (imageData) => {
        items.push({
          id: 'item-' + Date.now(),
          type,
          title: title || 'Untitled Item',
          category,
          location,
          date,
          description,
          contact: contact || 'Not provided',
          image: imageData || '',
          status: 'open',
          finder: null,
          createdAt: Date.now()
        });
        saveItems();
        renderItems();
        reportForm.reset();

        // Close report modal if your index.html has one
        const reportModal = document.getElementById('reportModal');
        if (reportModal) {
          reportModal.classList.add('hidden');
          reportModal.classList.remove('flex');
        }
      };

      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => addItem(ev.target.result);
        reader.readAsDataURL(file);
      } else {
        addItem('');
      }
    });
  }
});