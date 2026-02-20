// Array que almacena todos los microcréditos
let items = [];

// ID del crédito que se está editando (null si es nuevo)
let editingItemId = null;

// ============================================
// CATEGORÍAS — Tipos de microcrédito
// ============================================
const CATEGORIES = {
  emprendimiento: { name: 'Emprendimiento', emoji: '🚀' },
  agropecuario:   { name: 'Agropecuario',   emoji: '🌱' },
  comercio:       { name: 'Comercio',        emoji: '🏪' },
  vivienda:       { name: 'Vivienda',        emoji: '🏠' },
};

// Niveles de riesgo
const PRIORITIES = {
  high:   { name: 'Riesgo Alto',   color: '#ef4444' },
  medium: { name: 'Riesgo Medio',  color: '#f59e0b' },
  low:    { name: 'Riesgo Bajo',   color: '#22c55e' },
};

// ============================================
// PERSISTENCIA (LocalStorage)
// ============================================

const loadItems = () => {
  const stored = localStorage.getItem('microcreditos');
  return stored ? JSON.parse(stored) : [];
};

const saveItems = itemsToSave => {
  localStorage.setItem('microcreditos', JSON.stringify(itemsToSave));
};

// ============================================
// CRUD — CREAR CRÉDITO
// ============================================

const createItem = (itemData = {}) => {
  const newItem = {
    id:          Date.now(),
    name:        itemData.name        ?? '',
    description: itemData.description ?? '',
    category:    itemData.category    ?? 'comercio',
    priority:    itemData.priority    ?? 'medium',
    active:      true,
    createdAt:   new Date().toISOString(),
    updatedAt:   null,
    // Propiedades específicas del dominio
    amount:      itemData.amount      ?? 0,
    term:        itemData.term        ?? 12,
    ...itemData,
  };
  const newItems = [...items, newItem];
  saveItems(newItems);
  return newItems;
};

// ============================================
// CRUD — ACTUALIZAR CRÉDITO
// ============================================

const updateItem = (id, updates) => {
  const updatedItems = items.map(item =>
    item.id === id
      ? { ...item, ...updates, updatedAt: new Date().toISOString() }
      : item
  );
  saveItems(updatedItems);
  return updatedItems;
};

// ============================================
// CRUD — ELIMINAR CRÉDITO
// ============================================

const deleteItem = id => {
  const filteredItems = items.filter(item => item.id !== id);
  saveItems(filteredItems);
  return filteredItems;
};

// ============================================
// CRUD — TOGGLE ESTADO ACTIVO/CERRADO
// ============================================

const toggleItemActive = id => {
  const updatedItems = items.map(item =>
    item.id === id
      ? { ...item, active: !item.active, updatedAt: new Date().toISOString() }
      : item
  );
  saveItems(updatedItems);
  return updatedItems;
};

const clearInactive = () => {
  const activeItems = items.filter(item => item.active);
  saveItems(activeItems);
  return activeItems;
};

// ============================================
// FILTROS Y BÚSQUEDA
// ============================================

const filterByStatus = (itemsToFilter, status = 'all') => {
  if (status === 'all')      return itemsToFilter;
  if (status === 'active')   return itemsToFilter.filter(item => item.active);
  if (status === 'inactive') return itemsToFilter.filter(item => !item.active);
  return itemsToFilter;
};

const filterByCategory = (itemsToFilter, category = 'all') => {
  if (category === 'all') return itemsToFilter;
  return itemsToFilter.filter(item => item.category === category);
};

const filterByPriority = (itemsToFilter, priority = 'all') => {
  if (priority === 'all') return itemsToFilter;
  return itemsToFilter.filter(item => item.priority === priority);
};

const searchItems = (itemsToFilter, query) => {
  if (!query || query.trim() === '') return itemsToFilter;
  const searchTerm = query.toLowerCase();
  return itemsToFilter.filter(item =>
    item.name.toLowerCase().includes(searchTerm) ||
    (item.description ?? '').toLowerCase().includes(searchTerm)
  );
};

const applyFilters = (itemsToFilter, filters = {}) => {
  const { status = 'all', category = 'all', priority = 'all', search = '' } = filters;
  let result = filterByStatus(itemsToFilter, status);
  result = filterByCategory(result, category);
  result = filterByPriority(result, priority);
  result = searchItems(result, search);
  return result;
};

// ============================================
// ESTADÍSTICAS
// ============================================

const getStats = (itemsToAnalyze = []) => {
  const total    = itemsToAnalyze.length;
  const active   = itemsToAnalyze.filter(item => item.active).length;
  const inactive = total - active;

  const byCategory = itemsToAnalyze.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + 1;
    return acc;
  }, {});

  const byPriority = itemsToAnalyze.reduce((acc, item) => {
    acc[item.priority] = (acc[item.priority] ?? 0) + 1;
    return acc;
  }, {});

  return { total, active, inactive, byCategory, byPriority };
};

// ============================================
// RENDERIZADO — UTILIDADES
// ============================================

const getCategoryEmoji = category => CATEGORIES[category]?.emoji ?? '📌';

const formatDate = dateString => {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

// Formatea número como moneda COP
const formatCurrency = amount => {
  if (!amount || amount === 0) return '—';
  return new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0,
  }).format(amount);
};

// ============================================
// RENDERIZADO — TARJETA INDIVIDUAL
// ============================================

const renderItem = item => {
  const { id, name, description, category, priority, active, createdAt, amount, term } = item;

  return `
    <div class="item ${active ? '' : 'inactive'} priority-${priority}" data-item-id="${id}">
      <input type="checkbox" class="item-checkbox" ${active ? 'checked' : ''}>
      <div class="item-content">
        <h3 class="item-name">${name}</h3>
        ${description ? `<p class="item-description">${description}</p>` : ''}
        <div class="item-meta">
          <span class="badge badge-category">${getCategoryEmoji(category)} ${CATEGORIES[category]?.name ?? category}</span>
          <span class="badge badge-priority priority-${priority}">${PRIORITIES[priority]?.name ?? priority}</span>
          ${amount ? `<span class="badge badge-amount">💵 ${formatCurrency(amount)}</span>` : ''}
          ${term   ? `<span class="badge badge-term">🗓️ ${term} meses</span>` : ''}
          <span class="item-date">📅 ${formatDate(createdAt)}</span>
        </div>
      </div>
      <div class="item-actions">
        <button class="btn-edit"   title="Editar">✏️</button>
        <button class="btn-delete" title="Eliminar">🗑️</button>
      </div>
    </div>
  `;
};

// ============================================
// RENDERIZADO — LISTA COMPLETA
// ============================================

const renderItems = itemsToRender => {
  const itemList   = document.getElementById('item-list');
  const emptyState = document.getElementById('empty-state');

  if (itemsToRender.length === 0) {
    itemList.innerHTML = '';
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    itemList.innerHTML = itemsToRender.map(renderItem).join('');
  }
};

const renderStats = stats => {
  document.getElementById('stat-total').textContent    = stats.total;
  document.getElementById('stat-active').textContent   = stats.active;
  document.getElementById('stat-inactive').textContent = stats.inactive;

  const categoryStats = Object.entries(stats.byCategory)
    .map(([cat, count]) => `${getCategoryEmoji(cat)} ${CATEGORIES[cat]?.name ?? cat}: ${count}`)
    .join(' | ');
  document.getElementById('stats-details').textContent = categoryStats || 'Sin datos aún';
};

// ============================================
// EVENT HANDLERS
// ============================================

const handleFormSubmit = e => {
  e.preventDefault();

  const name        = document.getElementById('item-name').value.trim();
  const description = document.getElementById('item-description').value.trim();
  const category    = document.getElementById('item-category').value;
  const priority    = document.getElementById('item-priority').value;
  const amount      = parseFloat(document.getElementById('item-amount')?.value) || 0;
  const term        = parseInt(document.getElementById('item-term')?.value)    || 0;

  if (!name) {
    alert('El nombre del solicitante es obligatorio');
    return;
  }

  const itemData = { name, description, category, priority, amount, term };

  if (editingItemId) {
    items = updateItem(editingItemId, itemData);
  } else {
    items = createItem(itemData);
  }

  resetForm();
  renderItems(applyCurrentFilters());
  renderStats(getStats(items));
};

const handleItemToggle = itemId => {
  items = toggleItemActive(itemId);
  renderItems(applyCurrentFilters());
  renderStats(getStats(items));
};

const handleItemEdit = itemId => {
  const itemToEdit = items.find(item => item.id === itemId);
  if (!itemToEdit) return;

  document.getElementById('item-name').value        = itemToEdit.name;
  document.getElementById('item-description').value = itemToEdit.description ?? '';
  document.getElementById('item-category').value    = itemToEdit.category;
  document.getElementById('item-priority').value    = itemToEdit.priority;

  const amountInput = document.getElementById('item-amount');
  const termInput   = document.getElementById('item-term');
  if (amountInput) amountInput.value = itemToEdit.amount ?? '';
  if (termInput)   termInput.value   = itemToEdit.term   ?? '';

  document.getElementById('form-title').textContent       = '✏️ Editar Solicitud';
  document.getElementById('submit-btn').textContent       = 'Actualizar';
  document.getElementById('cancel-btn').style.display     = 'inline-block';

  editingItemId = itemId;
};

const handleItemDelete = itemId => {
  if (!confirm('¿Estás seguro de que deseas eliminar esta solicitud?')) return;
  items = deleteItem(itemId);
  renderItems(applyCurrentFilters());
  renderStats(getStats(items));
};

const getCurrentFilters = () => ({
  status:   document.getElementById('filter-status').value,
  category: document.getElementById('filter-category').value,
  priority: document.getElementById('filter-priority').value,
  search:   document.getElementById('search-input').value,
});

const applyCurrentFilters = () => applyFilters(items, getCurrentFilters());

const handleFilterChange = () => renderItems(applyCurrentFilters());

const resetForm = () => {
  document.getElementById('item-form').reset();
  document.getElementById('form-title').textContent   = '➕ Nueva Solicitud';
  document.getElementById('submit-btn').textContent   = 'Crear Solicitud';
  document.getElementById('cancel-btn').style.display = 'none';
  editingItemId = null;
};

// ============================================
// EVENT LISTENERS
// ============================================

const attachEventListeners = () => {
  document.getElementById('item-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('cancel-btn').addEventListener('click', resetForm);

  document.getElementById('filter-status').addEventListener('change',   handleFilterChange);
  document.getElementById('filter-category').addEventListener('change', handleFilterChange);
  document.getElementById('filter-priority').addEventListener('change', handleFilterChange);
  document.getElementById('search-input').addEventListener('input',     handleFilterChange);

  document.getElementById('clear-inactive').addEventListener('click', () => {
    if (confirm('¿Eliminar todas las solicitudes cerradas?')) {
      items = clearInactive();
      renderItems(applyCurrentFilters());
      renderStats(getStats(items));
    }
  });

  document.getElementById('item-list').addEventListener('click', e => {
    const itemElement = e.target.closest('.item');
    if (!itemElement) return;

    const itemId = parseInt(itemElement.dataset.itemId);

    if (e.target.classList.contains('item-checkbox')) {
      handleItemToggle(itemId);
    } else if (e.target.classList.contains('btn-edit')) {
      handleItemEdit(itemId);
    } else if (e.target.classList.contains('btn-delete')) {
      handleItemDelete(itemId);
    }
  });
};

// ============================================
// INICIALIZACIÓN
// ============================================

const init = () => {
  items = loadItems();
  renderItems(items);
  renderStats(getStats(items));
  attachEventListeners();
  console.log('✅ Plataforma de Microcréditos inicializada correctamente');
};

document.addEventListener('DOMContentLoaded', init);
