// 考试管理模块
function renderExams(el) {
  const exams = Store.getExams();
  el.innerHTML += `<div class="card">
    <div class="toolbar">
      <button class="btn btn-primary" onclick="showAddExam()">+ 新增考试安排</button>
      <select class="filter-select" onchange="filterExamType(this.value)">
        <option value="">全部类型</option><option>校内考试</option><option>全国统考</option>
      </select>
    </div>
    <div id="examTable">${renderExamTable(exams)}</div>
  </div>`;
}

function renderExamTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:40px">暂无考试安排</p>';
  return `<table><tr><th>考试名称</th><th>类型</th><th>日期</th><th>时间</th><th>地点</th><th>监考</th><th>操作</th></tr>
    ${list.map(e => `<tr><td>${e.name}</td>
      <td><span class="badge ${e.type==='全国统考'?'badge-purple':'badge-blue'}">${e.type}</span></td>
      <td>${e.date||'-'}</td><td>${e.time||'-'}</td><td>${e.location||'-'}</td><td>${e.invigilator||'-'}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="editExam('${e.id}')">编辑</button>
        <button class="btn btn-danger btn-sm" onclick="delExam('${e.id}')">删除</button></td></tr>`).join('')}
  </table>`;
}

function filterExamType(t) {
  const list = t ? Store.getExams().filter(e => e.type === t) : Store.getExams();
  document.getElementById('examTable').innerHTML = renderExamTable(list);
}

function showAddExam(editId) {
  const e = editId ? Store.getById('exams', editId) : {};
  showModal(editId?'编辑考试':'新增考试安排', `
    <div class="form-row">
      <div class="form-group"><label>考试名称</label><input id="eName" value="${e.name||''}"></div>
      <div class="form-group"><label>类型</label><select id="eType">
        <option ${e.type==='校内考试'?'selected':''}>校内考试</option>
        <option ${e.type==='全国统考'?'selected':''}>全国统考</option></select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>日期</label><input id="eDate" type="date" value="${e.date||''}"></div>
      <div class="form-group"><label>时间</label><input id="eTime" value="${e.time||''}" placeholder="如：9:00-11:00"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>地点</label><input id="eLoc" value="${e.location||''}"></div>
      <div class="form-group"><label>监考教师</label><input id="eInv" value="${e.invigilator||''}"></div>
    </div>`, () => {
    const data = { name:document.getElementById('eName').value.trim(), type:document.getElementById('eType').value,
      date:document.getElementById('eDate').value, time:document.getElementById('eTime').value,
      location:document.getElementById('eLoc').value, invigilator:document.getElementById('eInv').value };
    if (!data.name) { alert('请输入考试名称'); return; }
    if (editId) Store.updateExam(editId, data); else Store.addExam(data);
    navigate('exams');
  });
}
function editExam(id) { showAddExam(id); }
function delExam(id) { if(confirm('确定删除？')){Store.removeExam(id);navigate('exams');} }
