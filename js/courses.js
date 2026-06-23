// 课程教学管理
function renderCourses(el) {
  const courses = Store.getCourses();
  el.innerHTML += `<div class="card">
    <div class="toolbar">
      <button class="btn btn-primary" onclick="showAddCourse()">+ 新增课程</button>
      <select class="filter-select" onchange="filterCourseType(this.value)">
        <option value="">全部类型</option><option>必修</option><option>选修</option>
      </select>
    </div>
    <div id="courseTable">${renderCourseTable(courses)}</div>
  </div>`;
}

function renderCourseTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:40px">暂无课程</p>';
  return `<table><tr><th>课程名称</th><th>学分</th><th>学时</th><th>类型</th><th>授课教师</th><th>学期</th><th>操作</th></tr>
    ${list.map(c => `<tr><td>${c.name}</td><td>${c.credit||'-'}</td><td>${c.hours||'-'}</td>
      <td><span class="badge ${c.type==='必修'?'badge-blue':'badge-green'}">${c.type||'-'}</span></td>
      <td>${c.teacher||'-'}</td><td>${c.semester||'-'}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="editCourse('${c.id}')">编辑</button>
        <button class="btn btn-danger btn-sm" onclick="delCourse('${c.id}')">删除</button></td></tr>`).join('')}
  </table>`;
}

function filterCourseType(t) {
  const list = t ? Store.getCourses().filter(c => c.type === t) : Store.getCourses();
  document.getElementById('courseTable').innerHTML = renderCourseTable(list);
}

function showAddCourse(editId) {
  const c = editId ? Store.getById('courses', editId) : {};
  showModal(editId?'编辑课程':'新增课程', `
    <div class="form-row">
      <div class="form-group"><label>课程名称</label><input id="cName" value="${c.name||''}"></div>
      <div class="form-group"><label>授课教师</label><input id="cTeacher" value="${c.teacher||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>学分</label><input id="cCredit" type="number" value="${c.credit||''}"></div>
      <div class="form-group"><label>学时</label><input id="cHours" type="number" value="${c.hours||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>类型</label><select id="cType">
        <option ${c.type==='必修'?'selected':''}>必修</option><option ${c.type==='选修'?'selected':''}>选修</option></select></div>
      <div class="form-group"><label>学期</label><input id="cSem" value="${c.semester||''}" placeholder="如：2026春"></div>
    </div>
    <div class="form-group"><label>上课时间/地点</label><input id="cSchedule" value="${c.schedule||''}" placeholder="如：周六上午 教学楼301"></div>
  `, () => {
    const data = { name:document.getElementById('cName').value.trim(), teacher:document.getElementById('cTeacher').value,
      credit:parseFloat(document.getElementById('cCredit').value)||0, hours:parseInt(document.getElementById('cHours').value)||0,
      type:document.getElementById('cType').value, semester:document.getElementById('cSem').value,
      schedule:document.getElementById('cSchedule').value };
    if (!data.name) { alert('请输入课程名称'); return; }
    if (editId) Store.updateCourse(editId, data); else Store.addCourse(data);
    navigate('courses');
  });
}
function editCourse(id) { showAddCourse(id); }
function delCourse(id) { if (confirm('确定删除？')) { Store.removeCourse(id); navigate('courses'); } }
