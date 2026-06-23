// 成绩管理模块
function renderGrades(el) {
  const grades = Store.getGrades();
  const students = Store.getStudents();
  el.innerHTML += `<div class="card">
    <div class="toolbar">
      <button class="btn btn-primary" onclick="showAddGrade()">+ 录入成绩</button>
      <button class="btn btn-success" onclick="showNationalExam()">统考成绩录入</button>
      <select class="filter-select" onchange="filterGradeStu(this.value)">
        <option value="">全部学员</option>
        ${students.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}
      </select>
    </div>
    <div id="gradeTable">${renderGradeTable(grades)}</div>
  </div>`;
}

function renderGradeTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:40px">暂无成绩记录</p>';
  return `<table><tr><th>学员</th><th>课程</th><th>平时分</th><th>考试分</th><th>总评</th><th>学分</th><th>操作</th></tr>
    ${list.map(g => {
      const total = Math.round((g.daily||0)*0.3 + (g.exam||0)*0.7);
      return `<tr><td>${g.studentName||'-'}</td><td>${g.courseName||'-'}</td>
        <td>${g.daily||'-'}</td><td>${g.exam||'-'}</td>
        <td style="font-weight:600;color:${total>=60?'#43a047':'#e53935'}">${total}</td>
        <td>${g.credit||'-'}</td>
        <td><button class="btn btn-ghost btn-sm" onclick="editGrade('${g.id}')">编辑</button>
          <button class="btn btn-danger btn-sm" onclick="delGrade('${g.id}')">删除</button></td></tr>`;
    }).join('')}</table>`;
}

function filterGradeStu(sid) {
  const list = sid ? Store.getGrades().filter(g => g.studentId === sid) : Store.getGrades();
  document.getElementById('gradeTable').innerHTML = renderGradeTable(list);
}

function showAddGrade(editId) {
  const g = editId ? Store.getById('grades', editId) : {};
  const students = Store.getStudents();
  const courses = Store.getCourses();
  showModal(editId?'编辑成绩':'录入成绩', `
    <div class="form-row">
      <div class="form-group"><label>学员</label><select id="gStu">
        ${students.map(s=>`<option value="${s.id}" ${g.studentId===s.id?'selected':''}>${s.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>课程</label><select id="gCourse">
        ${courses.map(c=>`<option value="${c.id}" ${g.courseId===c.id?'selected':''}>${c.name}（${c.credit}学分）</option>`).join('')}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>平时分</label><input id="gDaily" type="number" value="${g.daily||''}"></div>
      <div class="form-group"><label>考试分</label><input id="gExam" type="number" value="${g.exam||''}"></div>
    </div>`, () => {
    const stu = students.find(s=>s.id===document.getElementById('gStu').value);
    const crs = courses.find(c=>c.id===document.getElementById('gCourse').value);
    const data = { studentId:stu?.id, studentName:stu?.name, courseId:crs?.id, courseName:crs?.name,
      credit:crs?.credit, daily:parseFloat(document.getElementById('gDaily').value)||0,
      exam:parseFloat(document.getElementById('gExam').value)||0 };
    if (editId) Store.updateGrade(editId, data); else Store.addGrade(data);
    navigate('grades');
  });
}
function editGrade(id) { showAddGrade(id); }
function delGrade(id) { if(confirm('确定删除？')){Store.removeGrade(id);navigate('grades');} }

function showNationalExam() {
  const students = Store.getStudents();
  showModal('全国统考成绩录入', `
    <div class="form-group"><label>学员</label><select id="neStu">
      ${students.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
    <div class="form-row">
      <div class="form-group"><label>外语成绩</label><input id="neLang" type="number" placeholder="满分100"></div>
      <div class="form-group"><label>学科综合</label><input id="neSubj" type="number" placeholder="满分100"></div>
    </div>`, () => {
    const stu = students.find(s=>s.id===document.getElementById('neStu').value);
    const lang = parseFloat(document.getElementById('neLang').value)||0;
    const subj = parseFloat(document.getElementById('neSubj').value)||0;
    Store.addGrade({studentId:stu?.id,studentName:stu?.name,courseName:'全国统考-外语',daily:0,exam:lang,credit:0,isNational:true});
    if(subj) Store.addGrade({studentId:stu?.id,studentName:stu?.name,courseName:'全国统考-学科综合',daily:0,exam:subj,credit:0,isNational:true});
    navigate('grades');
  });
}
