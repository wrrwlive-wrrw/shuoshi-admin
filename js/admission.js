// 招生入学管理
function renderAdmission(el) {
  const apps = Store.getApplicants();
  el.innerHTML += `<div class="card">
    <div class="toolbar">
      <button class="btn btn-primary" onclick="showAddApplicant()">+ 新增申请</button>
      <input class="search-input" placeholder="搜索姓名..." oninput="filterApps(this.value)">
      <select class="filter-select" onchange="filterAppsByStatus(this.value)">
        <option value="">全部状态</option><option>待审核</option><option>审核通过</option><option>已录取</option><option>已报到</option>
      </select>
    </div>
    <div id="appTable">${renderAppTable(apps)}</div>
  </div>`;
}

function renderAppTable(apps) {
  if (!apps.length) return '<p style="color:#aaa;text-align:center;padding:40px">暂无申请记录</p>';
  return `<table><tr><th>姓名</th><th>性别</th><th>申请专业</th><th>学历</th><th>工作单位</th><th>状态</th><th>操作</th></tr>
    ${apps.map(a => `<tr><td>${a.name}</td><td>${a.gender||'-'}</td><td>${a.major||'-'}</td>
      <td>${a.education||'-'}</td><td>${a.company||'-'}</td>
      <td><span class="badge ${appBadge(a.status)}">${a.status}</span></td>
      <td><button class="btn btn-ghost btn-sm" onclick="editApplicant('${a.id}')">编辑</button>
        <button class="btn btn-sm btn-primary" onclick="auditApp('${a.id}')">审核</button></td></tr>`).join('')}
  </table>`;
}

function appBadge(s) {
  return {'待审核':'badge-orange','审核通过':'badge-blue','已录取':'badge-green','已报到':'badge-purple','已拒绝':'badge-red'}[s]||'badge-gray';
}

function filterApps(kw) {
  const list = Store.getApplicants().filter(a => a.name.includes(kw));
  document.getElementById('appTable').innerHTML = renderAppTable(list);
}
function filterAppsByStatus(s) {
  const list = s ? Store.getApplicants().filter(a => a.status === s) : Store.getApplicants();
  document.getElementById('appTable').innerHTML = renderAppTable(list);
}

function showAddApplicant(editId) {
  const a = editId ? Store.getById('applicants', editId) : {};
  showModal(editId?'编辑申请人':'新增申请人', `
    <div class="form-row">
      <div class="form-group"><label>姓名</label><input id="aName" value="${a.name||''}"></div>
      <div class="form-group"><label>性别</label><select id="aGender">
        <option ${a.gender==='男'?'selected':''}>男</option><option ${a.gender==='女'?'selected':''}>女</option></select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>身份证号</label><input id="aIdCard" value="${a.idCard||''}"></div>
      <div class="form-group"><label>手机号</label><input id="aPhone" value="${a.phone||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>最高学历</label><select id="aEdu">
        <option ${a.education==='本科'?'selected':''}>本科</option><option ${a.education==='硕士'?'selected':''}>硕士</option></select></div>
      <div class="form-group"><label>申请专业</label><input id="aMajor" value="${a.major||''}" placeholder="如：工商管理"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>毕业院校</label><input id="aSchool" value="${a.school||''}"></div>
      <div class="form-group"><label>工作单位</label><input id="aCompany" value="${a.company||''}"></div>
    </div>`, () => {
    const data = { name:document.getElementById('aName').value.trim(), gender:document.getElementById('aGender').value,
      idCard:document.getElementById('aIdCard').value, phone:document.getElementById('aPhone').value,
      education:document.getElementById('aEdu').value, major:document.getElementById('aMajor').value,
      school:document.getElementById('aSchool').value, company:document.getElementById('aCompany').value,
      status: a.status || '待审核' };
    if (!data.name) { alert('请输入姓名'); return; }
    if (editId) Store.updateApplicant(editId, data); else Store.addApplicant(data);
    navigate('admission');
  });
}
function editApplicant(id) { showAddApplicant(id); }

function auditApp(id) {
  const a = Store.getById('applicants', id);
  const next = {'待审核':'审核通过','审核通过':'已录取','已录取':'已报到'}[a.status];
  if (!next) { alert('当前状态无法推进'); return; }
  if (confirm(`确认将 ${a.name} 状态改为"${next}"？`)) {
    Store.updateApplicant(id, { status: next });
    navigate('admission');
  }
}
