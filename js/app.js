// 主控逻辑 - 登录、路由、导航、仪表盘
let currentModule = 'dashboard';

const NAV_ITEMS = [
  { id: 'dashboard', icon: '&#9776;', label: '仪表盘' },
  { id: 'admission', icon: '&#128221;', label: '招生入学' },
  { id: 'students', icon: '&#127891;', label: '学籍管理' },
  { id: 'courses', icon: '&#128214;', label: '课程教学' },
  { id: 'grades', icon: '&#128200;', label: '成绩管理' },
  { id: 'exams', icon: '&#128203;', label: '考试管理' },
  { id: 'thesis', icon: '&#128220;', label: '导师论文' },
  { id: 'degree', icon: '&#127942;', label: '学位管理' },
  { id: 'finance', icon: '&#128176;', label: '财务管理', role: '财务人员' },
  { id: 'users', icon: '&#128101;', label: '用户管理', role: '管理员' },
  { id: 'data', icon: '&#128190;', label: '数据管理', role: '管理员' }
];

function initApp() {
  Store.initDefault();
  const cur = Store.getCurrentUser();
  if (cur && !cur.username) Store.logout();
  if (!Store.getCurrentUser()) { showLogin(); return; }
  renderApp();
}

function showLogin() {
  document.getElementById('app').innerHTML = `
    <div class="login-page">
      <div class="login-card">
        <h2>继续教育申硕管理平台</h2>
        <p class="login-sub">同等学力人员申请硕士学位管理系统</p>
        <div class="form-group"><label>用户名</label><input id="loginUser" placeholder="请输入用户名"></div>
        <div class="form-group"><label>密码</label><input id="loginPass" type="password" placeholder="请输入密码"></div>
        <button class="btn btn-primary" style="width:100%;padding:10px;font-size:15px" onclick="doLogin()">登 录</button>
      </div>
    </div>`;
}

function doLogin() {
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPass').value;
  if (!username) { alert('请输入用户名'); return; }
  const user = Store.getUsers().find(u => u.username === username && u.password === password);
  if (!user) { alert('用户名或密码错误'); return; }
  Store.setCurrentUser(user);
  renderApp();
}

function doLogout() { Store.logout(); showLogin(); }

function renderApp() {
  document.getElementById('app').innerHTML = `
    <div class="app-layout">
      <aside class="sidebar"><div class="sidebar-header"><h2>申硕管理</h2><p>继续教育平台</p></div>
        <nav class="nav-menu" id="navMenu"></nav></aside>
      <main class="main" id="mainContent"></main>
    </div>`;
  renderSidebar();
  navigate('dashboard');
}

function renderSidebar() {
  const user = Store.getCurrentUser();
  const nav = document.getElementById('navMenu');
  const items = NAV_ITEMS.filter(it => {
    if (!it.role) return true;
    if (user.role === '管理员') return true;
    return it.role === user.role;
  });
  nav.innerHTML = items.map(item => `
    <div class="nav-item ${item.id===currentModule?'active':''}" onclick="navigate('${item.id}')">
      <span class="icon">${item.icon}</span><span>${item.label}</span>
    </div>`).join('') + `
    <div class="nav-divider"></div>
    <div class="nav-item" onclick="doLogout()"><span class="icon">&#10140;</span><span>退出</span></div>`;
}

function navigate(module) {
  currentModule = module;
  renderSidebar();
  const el = document.getElementById('mainContent');
  const user = Store.getCurrentUser();
  el.innerHTML = `<div class="topbar"><h1>${getTitle(module)}</h1>
    <div class="user-info"><b>${user.name}</b>（${user.role}）</div></div>`;
  const fn = { dashboard:renderDashboard, admission:renderAdmission, students:renderStudents,
    courses:renderCourses, grades:renderGrades, exams:renderExams, thesis:renderThesis,
    degree:renderDegree, finance:renderFinance, users:renderUsers, data:renderData };
  if (fn[module]) fn[module](el);
}

function getTitle(m) {
  const map = {dashboard:'仪表盘',admission:'招生入学',students:'学籍管理',courses:'课程教学',
    grades:'成绩管理',exams:'考试管理',thesis:'导师论文',degree:'学位管理',
    finance:'财务管理',users:'用户管理',data:'数据管理'};
  return map[m]||'';
}

// 仪表盘
function renderDashboard(el) {
  const apps = Store.getApplicants();
  const stu = Store.getStudents();
  const deg = Store.getDegrees();
  const fin = Store.getFinances();
  const unpaid = fin.filter(f => f.status === '未缴').length;
  el.innerHTML += `
    <div class="stats-grid">
      <div class="stat-card"><div class="num">${apps.length}</div><div class="label">申请人数</div></div>
      <div class="stat-card"><div class="num">${stu.filter(s=>s.status==='在读').length}</div><div class="label">在读学员</div></div>
      <div class="stat-card"><div class="num">${deg.filter(d=>d.status==='已授予').length}</div><div class="label">已授学位</div></div>
      <div class="stat-card"><div class="num num-red">${unpaid}</div><div class="label">待缴费</div></div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:12px">快捷操作</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-primary" onclick="navigate('admission')">招生管理</button>
        <button class="btn btn-success" onclick="navigate('grades')">成绩录入</button>
        <button class="btn btn-ghost" onclick="navigate('degree')">学位管理</button>
      </div>
    </div>`;
}

// 用户管理
function renderUsers(el) {
  const users = Store.getUsers();
  el.innerHTML += `<div class="card">
    <div class="toolbar"><button class="btn btn-primary" onclick="showAddUser()">+ 添加用户</button></div>
    <table><tr><th>姓名</th><th>用户名</th><th>角色</th><th>操作</th></tr>
    ${users.map(u=>`<tr><td>${u.name}</td><td>${u.username}</td><td>${u.role}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="changePass('${u.id}')">改密码</button>
        <button class="btn btn-danger btn-sm" onclick="delUser('${u.id}')">删除</button></td></tr>`).join('')}
    </table></div>`;
}
function showAddUser() {
  showModal('添加用户',`
    <div class="form-row"><div class="form-group"><label>姓名</label><input id="uName"></div>
      <div class="form-group"><label>用户名</label><input id="uUser"></div></div>
    <div class="form-row"><div class="form-group"><label>密码</label><input id="uPass" value="123456"></div>
      <div class="form-group"><label>角色</label><select id="uRole">
        <option>管理员</option><option>教务人员</option><option>财务人员</option></select></div></div>`,
  ()=>{
    const name=document.getElementById('uName').value.trim();
    const username=document.getElementById('uUser').value.trim();
    if(!name||!username){alert('请填写完整');return;}
    Store.addUser({name,username,password:document.getElementById('uPass').value,role:document.getElementById('uRole').value});
    navigate('users');
  });
}
function changePass(id) {
  showModal('修改密码',`<div class="form-group"><label>新密码</label><input id="np" type="password"></div>
    <div class="form-group"><label>确认</label><input id="np2" type="password"></div>`,()=>{
    const p=document.getElementById('np').value,p2=document.getElementById('np2').value;
    if(!p){alert('请输入密码');return;} if(p!==p2){alert('不一致');return;}
    Store.updateUser(id,{password:p}); alert('已修改');
  });
}
function delUser(id){if(confirm('确定删除？')){Store.removeUser(id);navigate('users');}}

// 数据管理
function renderData(el) {
  el.innerHTML += `<div class="card"><h3>导出数据</h3><p style="color:#888;margin:8px 0;font-size:13px">导出全部数据为JSON</p>
    <button class="btn btn-primary" onclick="exportAll()">导出</button></div>
    <div class="card"><h3>导入数据</h3><input type="file" accept=".json" onchange="importAll(event)"></div>
    <div class="card"><h3 style="color:#e53935">清空数据</h3>
    <button class="btn btn-danger" onclick="clearAll()">清空所有数据</button></div>`;
}
function exportAll(){
  const keys=['applicants','students','courses','grades','exams','supervisors','theses','degrees','finances','users'];
  const data={};keys.forEach(k=>data[k]=Store.getList(k));
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=`shuoshi-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();
}
function importAll(e){
  const f=e.target.files[0];if(!f)return;
  const r=new FileReader();r.onload=ev=>{if(confirm('将覆盖当前数据，确认？')){
    const d=JSON.parse(ev.target.result);
    Object.keys(d).forEach(k=>localStorage.setItem('ms_'+k,JSON.stringify(d[k])));
    alert('导入成功');navigate('dashboard');}};r.readAsText(f);
}
function clearAll(){if(confirm('确定清空？不可恢复！')){
  ['applicants','students','courses','grades','exams','supervisors','theses','degrees','finances','users'].forEach(k=>localStorage.removeItem('ms_'+k));
  Store.initDefault();alert('已清空');navigate('dashboard');}}

// 通用模态框
function showModal(title,html,onSave){
  const ov=document.createElement('div');ov.className='modal-overlay';
  ov.innerHTML=`<div class="modal"><div class="modal-header"><h3>${title}</h3>
    <button class="modal-close" onclick="closeModal()">&times;</button></div>
    <div class="modal-body">${html}</div><div class="modal-footer">
    <button class="btn btn-ghost" onclick="closeModal()">取消</button>
    <button class="btn btn-primary" id="modalSave">保存</button></div></div>`;
  document.body.appendChild(ov);
  ov.querySelector('#modalSave').onclick=()=>{onSave();closeModal();};
  ov.onclick=e=>{if(e.target===ov)closeModal();};
}
function closeModal(){const m=document.querySelector('.modal-overlay');if(m)m.remove();}
function formatDate(iso){return iso?iso.slice(0,10):'-';}

document.addEventListener('DOMContentLoaded', initApp);
