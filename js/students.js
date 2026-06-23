// 学籍管理模块
function renderStudents(el) {
  const students = Store.getStudents();
  el.innerHTML += `<div class="card">
    <div class="toolbar">
      <button class="btn btn-primary" onclick="showAddStudent()">+ 新增学员</button>
      <button class="btn btn-success" onclick="enrollFromApp()">从录取名单导入</button>
      <input class="search-input" placeholder="搜索姓名/学号..." oninput="filterStu(this.value)">
      <select class="filter-select" onchange="filterStuStatus(this.value)">
        <option value="">全部状态</option><option>在读</option><option>课程结业</option><option>论文阶段</option><option>已毕业</option><option>休学</option><option>退学</option>
      </select>
    </div>
    <div id="stuTable">${renderStuTable(students)}</div>
  </div>`;
}

function renderStuTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:40px">暂无学员</p>';
  return `<table><tr><th>学号</th><th>姓名</th><th>专业</th><th>入学年份</th><th>导师</th><th>状态</th><th>操作</th></tr>
    ${list.map(s => `<tr><td>${s.studentNo||'-'}</td><td>${s.name}</td><td>${s.major||'-'}</td>
      <td>${s.enrollYear||'-'}</td><td>${s.supervisor||'-'}</td>
      <td><span class="badge ${stuBadge(s.status)}">${s.status}</span></td>
      <td><button class="btn btn-ghost btn-sm" onclick="editStudent('${s.id}')">编辑</button>
        <button class="btn btn-sm btn-ghost" onclick="stuAction('${s.id}')">异动</button></td></tr>`).join('')}
  </table>`;
}

function stuBadge(s) {
  return {'在读':'badge-blue','课程结业':'badge-green','论文阶段':'badge-purple','已毕业':'badge-green','休学':'badge-orange','退学':'badge-red'}[s]||'badge-gray';
}

function filterStu(kw) {
  const list = Store.getStudents().filter(s => s.name.includes(kw) || (s.studentNo||'').includes(kw));
  document.getElementById('stuTable').innerHTML = renderStuTable(list);
}
function filterStuStatus(st) {
  const list = st ? Store.getStudents().filter(s => s.status === st) : Store.getStudents();
  document.getElementById('stuTable').innerHTML = renderStuTable(list);
}

function showAddStudent(editId) {
  const s = editId ? Store.getById('students', editId) : {};
  showModal(editId?'编辑学员':'新增学员', `
    <div class="form-row">
      <div class="form-group"><label>姓名</label><input id="sName" value="${s.name||''}"></div>
      <div class="form-group"><label>专业</label><input id="sMajor" value="${s.major||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>入学年份</label><input id="sYear" value="${s.enrollYear||new Date().getFullYear()}"></div>
      <div class="form-group"><label>导师</label><input id="sSup" value="${s.supervisor||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>手机</label><input id="sPhone" value="${s.phone||''}"></div>
      <div class="form-group"><label>状态</label><select id="sStatus">
        <option ${s.status==='在读'?'selected':''}>在读</option><option ${s.status==='课程结业'?'selected':''}>课程结业</option>
        <option ${s.status==='论文阶段'?'selected':''}>论文阶段</option><option ${s.status==='已毕业'?'selected':''}>已毕业</option>
        <option ${s.status==='休学'?'selected':''}>休学</option><option ${s.status==='退学'?'selected':''}>退学</option>
      </select></div>
    </div>`, () => {
    const data = { name:document.getElementById('sName').value.trim(), major:document.getElementById('sMajor').value,
      enrollYear:document.getElementById('sYear').value, supervisor:document.getElementById('sSup').value,
      phone:document.getElementById('sPhone').value, status:document.getElementById('sStatus').value };
    if (!data.name) { alert('请输入姓名'); return; }
    if (editId) Store.updateStudent(editId, data); else Store.addStudent(data);
    navigate('students');
  });
}
function editStudent(id) { showAddStudent(id); }

function stuAction(id) {
  const s = Store.getById('students', id);
  const action = prompt('请输入异动类型：休学/复学/退学/延期');
  if (!action) return;
  const statusMap = {'休学':'休学','退学':'退学','复学':'在读','延期':s.status};
  if (statusMap[action] !== undefined) { Store.updateStudent(id, {status:statusMap[action]}); navigate('students'); }
  else alert('无效操作');
}

function enrollFromApp() {
  const apps = Store.getApplicants().filter(a => a.status === '已报到');
  if (!apps.length) { alert('没有已报到的申请人可导入'); return; }
  if (!confirm(`将导入 ${apps.length} 名已报到申请人为正式学员，确认？`)) return;
  apps.forEach(a => {
    const exists = Store.getStudents().find(s => s.name === a.name && s.major === a.major);
    if (!exists) Store.addStudent({ name:a.name, major:a.major, phone:a.phone, enrollYear:new Date().getFullYear(), status:'在读', supervisor:'' });
  });
  alert('导入完成'); navigate('students');
}
