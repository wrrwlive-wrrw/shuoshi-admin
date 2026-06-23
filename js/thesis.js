// 导师与论文管理
function renderThesis(el) {
  const supervisors = Store.getSupervisors();
  const theses = Store.getTheses();
  el.innerHTML += `<div class="card">
    <h3 style="margin-bottom:12px">导师库</h3>
    <div class="toolbar"><button class="btn btn-primary" onclick="showAddSupervisor()">+ 添加导师</button></div>
    <div id="supTable">${renderSupTable(supervisors)}</div>
  </div>
  <div class="card">
    <h3 style="margin-bottom:12px">学位论文管理</h3>
    <div class="toolbar"><button class="btn btn-primary" onclick="showAddThesis()">+ 新增论文</button></div>
    <div id="thesisTable">${renderThesisTable(theses)}</div>
  </div>`;
}

function renderSupTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:20px">暂无导师</p>';
  return `<table><tr><th>姓名</th><th>职称</th><th>研究方向</th><th>可带学生</th><th>操作</th></tr>
    ${list.map(s=>`<tr><td>${s.name}</td><td>${s.title||'-'}</td><td>${s.field||'-'}</td><td>${s.capacity||'-'}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="editSup('${s.id}')">编辑</button>
        <button class="btn btn-danger btn-sm" onclick="delSup('${s.id}')">删除</button></td></tr>`).join('')}
  </table>`;
}

function renderThesisTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:20px">暂无论文</p>';
  return `<table><tr><th>论文题目</th><th>学员</th><th>导师</th><th>状态</th><th>操作</th></tr>
    ${list.map(t=>`<tr><td>${t.title||'-'}</td><td>${t.studentName||'-'}</td><td>${t.supervisorName||'-'}</td>
      <td><span class="badge ${thesisBadge(t.status)}">${t.status||'-'}</span></td>
      <td><button class="btn btn-ghost btn-sm" onclick="editThesis('${t.id}')">编辑</button>
        <button class="btn btn-sm btn-primary" onclick="advanceThesis('${t.id}')">推进</button></td></tr>`).join('')}
  </table>`;
}

function thesisBadge(s) {
  return {'开题':'badge-orange','中期检查':'badge-blue','查重':'badge-purple','答辩':'badge-green','通过':'badge-green','不通过':'badge-red'}[s]||'badge-gray';
}

function showAddSupervisor(editId) {
  const s = editId ? Store.getById('supervisors', editId) : {};
  showModal(editId?'编辑导师':'添加导师', `
    <div class="form-row">
      <div class="form-group"><label>姓名</label><input id="supName" value="${s.name||''}"></div>
      <div class="form-group"><label>职称</label><input id="supTitle" value="${s.title||''}" placeholder="教授/副教授"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>研究方向</label><input id="supField" value="${s.field||''}"></div>
      <div class="form-group"><label>可带学生数</label><input id="supCap" type="number" value="${s.capacity||5}"></div>
    </div>
    <div class="form-group"><label>联系方式</label><input id="supContact" value="${s.contact||''}"></div>`, () => {
    const data = {name:document.getElementById('supName').value.trim(),title:document.getElementById('supTitle').value,
      field:document.getElementById('supField').value,capacity:parseInt(document.getElementById('supCap').value)||5,
      contact:document.getElementById('supContact').value};
    if(!data.name){alert('请输入姓名');return;}
    if(editId) Store.updateSupervisor(editId,data); else Store.addSupervisor(data);
    navigate('thesis');
  });
}
function editSup(id){showAddSupervisor(id);}
function delSup(id){if(confirm('确定删除？')){Store.removeSupervisor(id);navigate('thesis');}}

function showAddThesis(editId) {
  const t = editId ? Store.getById('theses', editId) : {};
  const students = Store.getStudents();
  const sups = Store.getSupervisors();
  showModal(editId?'编辑论文':'新增论文', `
    <div class="form-group"><label>论文题目</label><input id="tTitle" value="${t.title||''}"></div>
    <div class="form-row">
      <div class="form-group"><label>学员</label><select id="tStu">
        ${students.map(s=>`<option value="${s.id}" ${t.studentId===s.id?'selected':''}>${s.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>导师</label><select id="tSup">
        ${sups.map(s=>`<option value="${s.id}" ${t.supervisorId===s.id?'selected':''}>${s.name}</option>`).join('')}</select></div>
    </div>
    <div class="form-group"><label>状态</label><select id="tStatus">
      <option ${t.status==='开题'?'selected':''}>开题</option><option ${t.status==='中期检查'?'selected':''}>中期检查</option>
      <option ${t.status==='查重'?'selected':''}>查重</option><option ${t.status==='答辩'?'selected':''}>答辩</option>
      <option ${t.status==='通过'?'selected':''}>通过</option><option ${t.status==='不通过'?'selected':''}>不通过</option>
    </select></div>`, () => {
    const stu=students.find(s=>s.id===document.getElementById('tStu').value);
    const sup=sups.find(s=>s.id===document.getElementById('tSup').value);
    const data={title:document.getElementById('tTitle').value.trim(),studentId:stu?.id,studentName:stu?.name,
      supervisorId:sup?.id,supervisorName:sup?.name,status:document.getElementById('tStatus').value};
    if(!data.title){alert('请输入题目');return;}
    if(editId) Store.updateThesis(editId,data); else Store.addThesis(data);
    navigate('thesis');
  });
}
function editThesis(id){showAddThesis(id);}
function advanceThesis(id) {
  const t = Store.getById('theses', id);
  const flow = {'开题':'中期检查','中期检查':'查重','查重':'答辩','答辩':'通过'};
  const next = flow[t.status];
  if(!next){alert('已完成或无法推进');return;}
  if(confirm(`将论文状态推进为"${next}"？`)){Store.updateThesis(id,{status:next});navigate('thesis');}
}
