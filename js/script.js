// Get items from localStorage
function getItems() {
  return JSON.parse(localStorage.getItem("items")) || [];
}

// Save items to localStorage
function saveItems(items) {
  localStorage.setItem("items", JSON.stringify(items));
}
// Populate table of items (view)
function populateViewTable(){
  const tbody = document.querySelector('#itemsTable tbody');
  if (!tbody) return;
  const items = getItems();
  tbody.innerHTML = '';
  items.forEach(item=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td data-label="Item Name">${item.name}</td><td data-label="Price">₹${item.price}</td><td data-label="Category">${item.category}</td>`;
    tbody.appendChild(tr);
  });
}

// Populate select boxes for edit & delete
// (select-based UI removed) helper kept for compatibility if needed
function populateSelect(selectId){
  const select = document.getElementById(selectId);
  if (!select) return;
  select.innerHTML = '';
  const items = getItems();
  items.forEach((item,index)=>{
    const option = document.createElement('option');
    option.value = index;
    option.textContent = item.name;
    select.appendChild(option);
  });
}

// Add Item
function setupAddForm(){
  const addForm = document.getElementById('addItemForm');
  if (!addForm) return;
  addForm.addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('itemName').value.trim();
    const category = document.getElementById('itemCategory').value.trim();
    const price = document.getElementById('itemPrice').value.trim();
    if (!name || !category || !price) { alert('Please fill all fields'); return; }
    const items = getItems();
    items.push({name,category,price});
    saveItems(items);
    alert('Item added successfully!');
    addForm.reset();
    populateViewTable();
    populateSelect('editItemSelect');
    populateSelect('deleteItemSelect');
  });
}

// Edit Item
// Render edit section: show list of items with Edit buttons; inline edit on click
function renderEditSection(){
  const container = document.getElementById('editList');
  if (!container) return;
  const items = getItems();
  if (items.length === 0) { container.innerHTML = '<p>No items available.</p>'; return; }
  const table = document.createElement('table');
  table.style.width = '100%';
  table.style.borderCollapse = 'collapse';
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>Item</th><th>Price</th><th>Category</th><th>Action</th></tr>';
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  items.forEach((item,idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${item.name}</td><td>₹${item.price}</td><td>${item.category}</td><td><button data-idx="${idx}" class="btn-custom edit-btn">Edit</button></td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  container.innerHTML = '';
  container.appendChild(table);

  container.querySelectorAll('.edit-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const idx = Number(btn.getAttribute('data-idx'));
      const items = getItems();
      const item = items[idx];
      // replace row with inline edit form
      const row = btn.closest('tr');
      row.innerHTML = `<td><input class="edit-name" value="${item.name}" /></td><td><input class="edit-price" value="${item.price}" /></td><td><input class="edit-cat" value="${item.category}" /></td><td><button class="btn-custom save-edit">Save</button> <button class="btn-danger cancel-edit">Cancel</button></td>`;
      row.querySelector('.save-edit').addEventListener('click', ()=>{
        const newName = row.querySelector('.edit-name').value.trim();
        const newPrice = row.querySelector('.edit-price').value.trim();
        const newCat = row.querySelector('.edit-cat').value.trim();
        if (!newName || !newPrice || !newCat){ alert('Fill all fields'); return; }
        items[idx] = { name:newName, price:newPrice, category:newCat };
        saveItems(items);
        renderEditSection();
        populateViewTable();
      });
      row.querySelector('.cancel-edit').addEventListener('click', ()=>{ renderEditSection(); });
    });
  });
}

// Delete Item
// Render delete section: show items with per-row delete buttons
function renderDeleteSection(){
  const container = document.getElementById('deleteList');
  if (!container) return;
  const items = getItems();
  if (items.length === 0) { container.innerHTML = '<p>No items to delete.</p>'; return; }
  const table = document.createElement('table');
  table.style.width = '100%';
  table.style.borderCollapse = 'collapse';
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>Item</th><th>Price</th><th>Category</th><th>Action</th></tr>';
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  items.forEach((item,idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${item.name}</td><td>₹${item.price}</td><td>${item.category}</td><td><button data-idx="${idx}" class="btn-danger delete-row">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  container.innerHTML = '';
  container.appendChild(table);

  container.querySelectorAll('.delete-row').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const idx = Number(btn.getAttribute('data-idx'));
      const items = getItems();
      if (!confirm(`Delete "${items[idx].name}"?`)) return;
      items.splice(idx,1);
      saveItems(items);
      renderDeleteSection();
      populateViewTable();
    });
  });
}

// Initialize handlers on DOM ready
document.addEventListener('DOMContentLoaded', ()=>{
  setupAddForm();
  populateViewTable();
  // If there are stored items, show the View section by default so items are visible after reload
  const items = getItems();
  if (items && items.length > 0){
    // show view section instead of dashboard cards
    const ev = typeof showSection === 'function';
    if (ev) showSection('view');
  } else {
    // keep dashboard cards visible
    if (typeof showSection === 'function') showSection(null);
  }
});
