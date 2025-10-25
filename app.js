
// SPA logic using localStorage as persistence
const STORAGE_KEYS = {
  USERS: 'rufino_users_v1',
  ITEMS: 'rufino_items_v1',
  REQUESTS: 'rufino_requests_v1',
  CONFIG: 'rufino_config_v1',
  SESSION: 'rufino_session_v1'
};

// Utilities
const $ = (sel) => document.querySelector(sel);
const showView = (viewId) => {
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active-view'));
  const view = document.getElementById('view-'+viewId);
  if(view) view.classList.add('active-view');
  document.querySelectorAll('.sidebar a').forEach(a=>a.classList.remove('active'));
  document.querySelectorAll('.sidebar a[data-view]').forEach(a=>{
    if(a.dataset.view === viewId) a.classList.add('active');
  });
}

const read = (k) => JSON.parse(localStorage.getItem(k) || 'null');
const write = (k,v) => localStorage.setItem(k, JSON.stringify(v));

// Seed sample data
function seedData(){
  const users = [
    {id:1,nombre:'Admin Rufino',email:'admin@rufino.com',rol:'admin',password:'admin123'},
    {id:2,nombre:'Almacenista',email:'almacen@rufino.com',rol:'almacenista',password:'almacen123'},
    {id:3,nombre:'Docente Prueba',email:'docente@rufino.com',rol:'docente',password:'docente123'}
  ];
  const items = [
    {id:1,nombre_item:'Proyector Epson',descripcion:'Proyector para aulas',cantidad:2},
    {id:2,nombre_item:'Laptop HP',descripcion:'Portátil docente',cantidad:5},
    {id:3,nombre_item:'Tijeras',descripcion:'Juego de tijeras para manualidades',cantidad:30}
  ];
  const requests = [
    {id:1,id_usuario:3,usuario:'Docente Prueba',id_item:3,item:'Tijeras',cantidad:5,fecha:new Date().toLocaleString(),estado:'Pendiente'}
  ];
  write(STORAGE_KEYS.USERS, users);
  write(STORAGE_KEYS.ITEMS, items);
  write(STORAGE_KEYS.REQUESTS, requests);
  alert('Datos de ejemplo sembrados. Usuario admin: admin@rufino.com / admin123');
  location.reload();
}

// Authentication
function login(email,password){
  const users = read(STORAGE_KEYS.USERS) || [];
  const user = users.find(u=>u.email===email && u.password===password);
  if(user){
    write(STORAGE_KEYS.SESSION,user);
    renderUserPanel();
    navigate('dashboard');
    renderAll();
    return true;
  }
  return false;
}
function logout(){
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  renderUserPanel();
  navigate('login');
}

// Navigation and initial wiring
function navigate(view){
  if(view === 'login'){ showView('login'); return; }
  const session = read(STORAGE_KEYS.SESSION);
  if(!session){ showView('login'); return; }
  showView(view);
}

// Render user panel
function renderUserPanel(){
  const panel = $('#userPanel');
  const s = read(STORAGE_KEYS.SESSION);
  if(s){
    panel.innerHTML = `<span>Bienvenido, ${s.nombre} (${s.rol})</span>`;
  } else {
    panel.innerHTML = '';
  }
}

// INVENTORY CRUD
function renderInventory(filter=''){
  const tbody = $('#tableInventory tbody');
  const items = (read(STORAGE_KEYS.ITEMS) || []).filter(i=>i.nombre_item.toLowerCase().includes(filter.toLowerCase()));
  tbody.innerHTML = '';
  items.forEach(i=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${i.id}</td><td>${i.nombre_item}</td><td>${i.descripcion || ''}</td><td>${i.cantidad}</td>
      <td>
        <button class="btn" data-action="edit" data-id="${i.id}">Editar</button>
        <button class="btn" data-action="del" data-id="${i.id}">Eliminar</button>
      </td>`;
    tbody.appendChild(tr);
  });
  $('#countItems').innerText = items.length;
}

// USERS CRUD
function renderUsers(){
  const tbody = $('#tableUsers tbody');
  const users = read(STORAGE_KEYS.USERS) || [];
  tbody.innerHTML = '';
  users.forEach(u=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${u.id}</td><td>${u.nombre}</td><td>${u.email}</td><td>${u.rol}</td>
      <td>
        <button class="btn" data-action="editUser" data-id="${u.id}">Editar</button>
        <button class="btn" data-action="delUser" data-id="${u.id}">Eliminar</button>
      </td>`;
    tbody.appendChild(tr);
  });
  $('#countUsers').innerText = users.length;
}

// REQUESTS CRUD
function renderRequests(){
  const tbody = $('#tableRequests tbody');
  const reqs = read(STORAGE_KEYS.REQUESTS) || [];
  tbody.innerHTML = '';
  reqs.forEach(r=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.id}</td><td>${r.usuario}</td><td>${r.item}</td><td>${r.cantidad}</td><td>${r.fecha}</td><td>${r.estado}</td>
      <td>
        <button class="btn" data-action="viewReq" data-id="${r.id}">Ver</button>
        ${canApprove() ? `<button class="btn" data-action="approve" data-id="${r.id}">Aprobar</button><button class="btn" data-action="reject" data-id="${r.id}">Rechazar</button>` : ''}
      </td>`;
    tbody.appendChild(tr);
  });
  $('#countRequests').innerText = reqs.length;
}

function canApprove(){
  const s = read(STORAGE_KEYS.SESSION);
  return s && (s.rol === 'admin' || s.rol === 'almacenista');
}

// Helpers to get next id
function nextId(arr){ return arr.length ? Math.max(...arr.map(x=>x.id)) + 1 : 1; }

// Event handlers and modal forms
function openModal(html){
  $('#modalBody').innerHTML = html;
  $('#modal').classList.remove('hidden');
}
function closeModal(){
  $('#modal').classList.add('hidden');
  $('#modalBody').innerHTML = '';
}

// New item form
function showNewItemForm(id=null){
  const items = read(STORAGE_KEYS.ITEMS) || [];
  let item = {id:'',nombre_item:'',descripcion:'',cantidad:0};
  if(id){
    item = items.find(i=>i.id===Number(id));
  }
  openModal(`<h3>${id?'Editar item':'Nuevo item'}</h3>
    <label>Nombre: <input id="m_nombre" value="${item.nombre_item||''}" /></label>
    <label>Descripción: <input id="m_descr" value="${item.descripcion||''}" /></label>
    <label>Cantidad: <input id="m_cant" type="number" value="${item.cantidad||0}" /></label>
    <div class="row" style="margin-top:8px"><button id="saveItem" class="btn primary">${id?'Guardar':'Crear'}</button></div>`);
  $('#saveItem').onclick = ()=>{
    const nombre = $('#m_nombre').value.trim();
    const descr = $('#m_descr').value.trim();
    const cant = Number($('#m_cant').value) || 0;
    if(!nombre){ alert('Nombre requerido'); return; }
    if(id){
      const idx = items.findIndex(i=>i.id===Number(id));
      items[idx].nombre_item = nombre;
      items[idx].descripcion = descr;
      items[idx].cantidad = cant;
      write(STORAGE_KEYS.ITEMS, items);
    } else {
      const nid = nextId(items);
      items.push({id:nid,nombre_item:nombre,descripcion:descr,cantidad:cant});
      write(STORAGE_KEYS.ITEMS, items);
    }
    closeModal();
    renderInventory($('#searchItem').value);
  };
}

// Delete item
function deleteItem(id){
  if(!confirm('Eliminar item?')) return;
  let items = read(STORAGE_KEYS.ITEMS) || [];
  items = items.filter(i=>i.id!==Number(id));
  write(STORAGE_KEYS.ITEMS, items);
  renderInventory($('#searchItem').value);
}

// New user form
function showNewUserForm(id=null){
  const users = read(STORAGE_KEYS.USERS) || [];
  let u = {id:'',nombre:'',email:'',rol:'docente',password:''};
  if(id) u = users.find(x=>x.id===Number(id));
  openModal(`<h3>${id?'Editar usuario':'Nuevo usuario'}</h3>
    <label>Nombre: <input id="u_nombre" value="${u.nombre||''}" /></label>
    <label>Email: <input id="u_email" value="${u.email||''}" /></label>
    <label>Rol: <select id="u_rol"><option value="docente">Docente</option><option value="almacenista">Almacenista</option><option value="admin">Admin</option></select></label>
    <label>Contraseña: <input id="u_pass" value="${u.password||''}" /></label>
    <div class="row" style="margin-top:8px"><button id="saveUser" class="btn primary">${id?'Guardar':'Crear'}</button></div>`);
  if(id) $('#u_rol').value = u.rol;
  $('#saveUser').onclick = ()=>{
    const nombre = $('#u_nombre').value.trim();
    const email = $('#u_email').value.trim();
    const rol = $('#u_rol').value;
    const pass = $('#u_pass').value || 'changeme';
    if(!nombre||!email){ alert('Nombre y email requeridos'); return; }
    if(id){
      const idx = users.findIndex(x=>x.id===Number(id));
      users[idx].nombre = nombre; users[idx].email = email; users[idx].rol=rol; users[idx].password=pass;
      write(STORAGE_KEYS.USERS, users);
    } else {
      const nid = nextId(users);
      users.push({id:nid,nombre, email, rol, password:pass});
      write(STORAGE_KEYS.USERS, users);
    }
    closeModal();
    renderUsers();
  };
}

// Delete user
function deleteUser(id){
  if(!confirm('Eliminar usuario?')) return;
  let users = read(STORAGE_KEYS.USERS) || [];
  users = users.filter(u=>u.id!==Number(id));
  write(STORAGE_KEYS.USERS, users);
  renderUsers();
}

// New request
function showNewRequestForm(){
  const items = read(STORAGE_KEYS.ITEMS) || [];
  const s = read(STORAGE_KEYS.SESSION);
  if(!s){ alert('Inicia sesión'); return; }
  let options = items.map(i=>`<option value="${i.id}">${i.nombre_item} (Disponible: ${i.cantidad})</option>`).join('');
  openModal(`<h3>Crear solicitud</h3>
    <label>Item: <select id="r_item">${options}</select></label>
    <label>Cantidad: <input id="r_cant" type="number" value="1" /></label>
    <div class="row" style="margin-top:8px"><button id="saveReq" class="btn primary">Solicitar</button></div>`);
  $('#saveReq').onclick = ()=>{
    const id_item = Number($('#r_item').value);
    const cantidad = Number($('#r_cant').value) || 1;
    const items = read(STORAGE_KEYS.ITEMS) || [];
    const item = items.find(it=>it.id===id_item);
    if(!item){ alert('Item no válido'); return; }
    if(cantidad <=0){ alert('Cantidad inválida'); return; }
    const reqs = read(STORAGE_KEYS.REQUESTS) || [];
    const nid = nextId(reqs);
    const s = read(STORAGE_KEYS.SESSION);
    reqs.push({id:nid,id_usuario:s.id,usuario:s.nombre,id_item:item.id,item:item.nombre_item,cantidad,fecha:new Date().toLocaleString(),estado:'Pendiente'});
    write(STORAGE_KEYS.REQUESTS, reqs);
    closeModal();
    renderRequests();
  };
}

// Approve / reject request (for admin or almacenista)
function approveRequest(id){
  let reqs = read(STORAGE_KEYS.REQUESTS) || [];
  const r = reqs.find(x=>x.id===Number(id));
  if(!r) return;
  // reduce inventory
  let items = read(STORAGE_KEYS.ITEMS) || [];
  const it = items.find(i=>i.id===r.id_item);
  if(!it){ alert('Item no encontrado'); return; }
  if(it.cantidad < r.cantidad){ alert('No hay suficiente stock'); return; }
  it.cantidad -= r.cantidad;
  r.estado = 'Aprobada';
  write(STORAGE_KEYS.ITEMS, items);
  write(STORAGE_KEYS.REQUESTS, reqs);
  renderInventory($('#searchItem').value);
  renderRequests();
}

function rejectRequest(id){
  let reqs = read(STORAGE_KEYS.REQUESTS) || [];
  const r = reqs.find(x=>x.id===Number(id));
  if(!r) return;
  r.estado = 'Rechazada';
  write(STORAGE_KEYS.REQUESTS, reqs);
  renderRequests();
}

// View request details
function viewRequest(id){
  const reqs = read(STORAGE_KEYS.REQUESTS) || [];
  const r = reqs.find(x=>x.id===Number(id));
  if(!r) return;
  openModal(`<h3>Solicitud ${r.id}</h3><p><strong>Usuario:</strong> ${r.usuario}</p><p><strong>Item:</strong> ${r.item}</p><p><strong>Cantidad:</strong> ${r.cantidad}</p><p><strong>Fecha:</strong> ${r.fecha}</p><p><strong>Estado:</strong> ${r.estado}</p>`);
}

// Export CSV helpers
function toCsv(arr, headers){
  const rows = [headers.join(',')];
  arr.forEach(o=>{
    rows.push(headers.map(h=>JSON.stringify(o[h] ?? '')).join(','));
  });
  return rows.join('\n');
}
function exportInventoryCsv(){
  const items = read(STORAGE_KEYS.ITEMS) || [];
  const headers = ['id','nombre_item','descripcion','cantidad'];
  const csv = toCsv(items, headers);
  downloadFile(csv, 'inventario.csv');
}
function exportRequestsCsv(){
  const reqs = read(STORAGE_KEYS.REQUESTS) || [];
  const headers = ['id','usuario','item','cantidad','fecha','estado'];
  const csv = toCsv(reqs, headers);
  downloadFile(csv, 'solicitudes.csv');
}
function downloadFile(content, filename){
  const blob = new Blob([content], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

// Render all sections
function renderAll(){
  renderInventory($('#searchItem').value);
  renderUsers();
  renderRequests();
  $('#schoolName').value = (read(STORAGE_KEYS.CONFIG) || {}).schoolName || 'Colegio Rufino José Cuervo Centro';
}

// Event delegation for tables
document.addEventListener('click', (e)=>{
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  if(action === 'edit') showNewItemForm(id);
  if(action === 'del') deleteItem(id);
  if(action === 'editUser') showNewUserForm(id);
  if(action === 'delUser') deleteUser(id);
  if(action === 'viewReq') viewRequest(id);
  if(action === 'approve') approveRequest(id);
  if(action === 'reject') rejectRequest(id);
});

// Init wiring
function init(){
  renderUserPanel();
  // sidebar nav
  document.querySelectorAll('.sidebar a[data-view]').forEach(a=>{
    a.addEventListener('click', (ev)=>{ ev.preventDefault(); navigate(a.dataset.view); });
  });
  document.getElementById('logoutBtn').addEventListener('click',(ev)=>{ ev.preventDefault(); logout(); });

  // login form
  $('#loginForm').addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const email = $('#loginEmail').value.trim();
    const pass = $('#loginPassword').value.trim();
    if(!login(email,pass)){ alert('Credenciales incorrectas'); }
  });
  $('#seedBtn').addEventListener('click', seedData);

  // inventory actions
  $('#btnNewItem').addEventListener('click', ()=>showNewItemForm());
  $('#searchItem').addEventListener('input', (e)=>renderInventory(e.target.value));
  $('#exportCsv').addEventListener('click', exportInventoryCsv);

  // users
  $('#btnNewUser').addEventListener('click', ()=>showNewUserForm());

  // requests
  $('#btnNewRequest').addEventListener('click', ()=>showNewRequestForm());

  // modals
  $('#modalClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', (ev)=>{ if(ev.target.id === 'modal') closeModal(); });

  // reports export
  $('#btnExportInventory').addEventListener('click', exportInventoryCsv);
  $('#btnExportRequests').addEventListener('click', exportRequestsCsv);

  // config save
  $('#saveConfig').addEventListener('click', ()=>{
    const cfg = {schoolName: $('#schoolName').value.trim()};
    write(STORAGE_KEYS.CONFIG, cfg);
    alert('Configuración guardada');
  });

  // Initial view based on session
  const s = read(STORAGE_KEYS.SESSION);
  if(!s) navigate('login'); else navigate('dashboard');

  // Render initial counts
  renderAll();
}

window.addEventListener('DOMContentLoaded', init);
