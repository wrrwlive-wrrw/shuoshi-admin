// 学位管理模块
function renderDegree(el) {
  const degrees = Store.getDegrees();
  el.innerHTML += `<div class="card">
    <div class="toolbar">
      <button class="btn btn-primary" onclick="showApplyDegree()">+ 学位申请</button>
      <button class="btn btn-ghost" onclick="showVerifyDegree()">证书查验</button>
    </div>
    <div id="degreeTable">${renderDegreeTable(degrees)}</div>
  </div>`;
}

function renderDegreeTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:40px">暂无学位记录</p>';
  return `<table><tr><th>学员</th><th>专业</th><th>证书编号</th><th>状态</th><th>授予日期</th><th>操作</th></tr>
    ${list.map(d => `<tr><td>${d.studentName||'-'}</td><td>${d.major||'-'}</td>
      <td>${d.certNo||'-'}</td>
      <td><span class="badge ${degreeBadge(d.status)}">${d.status}</span></td>
      <td>${d.grantDate||'-'}</td>
      <td>${d.status==='待审批'?`<button class="btn btn-sm btn-primary" onclick="approveDegree('${d.id}')">审批</button>`:
        d.status==='已授予'?`<button class="btn btn-sm btn-ghost" onclick="printDegree('${d.id}')">打印</button>`:''}</td>
    </tr>`).join('')}</table>`;
}

function degreeBadge(s) {
  return {'待审批':'badge-orange','院系通过':'badge-blue','已授予':'badge-green','未通过':'badge-red'}[s]||'badge-gray';
}

function showApplyDegree() {
  const students = Store.getStudents();
  showModal('学位申请', `
    <div class="form-group"><label>选择学员</label><select id="dStu">
      ${students.filter(s=>s.status!=='已毕业').map(s=>`<option value="${s.id}">${s.name}（${s.major}）</option>`).join('')}
    </select></div>
    <p style="color:#888;font-size:12px">系统将自动检查学分、统考、论文条件</p>`, () => {
    const stu = students.find(s => s.id === document.getElementById('dStu').value);
    if (!stu) { alert('请选择学员'); return; }
    // 条件检查
    const grades = Store.getGrades().filter(g => g.studentId === stu.id);
    const totalCredit = grades.filter(g=>!g.isNational).reduce((s,g)=>s+(g.credit||0),0);
    const thesis = Store.getTheses().find(t => t.studentId === stu.id && t.status === '通过');
    const national = grades.filter(g => g.isNational && g.exam >= 60);
    let msg = [];
    if (totalCredit < 20) msg.push(`学分不足（已修${totalCredit}，需20）`);
    if (national.length < 2) msg.push('全国统考未全部通过');
    if (!thesis) msg.push('论文答辩未通过');
    if (msg.length) { alert('条件不满足：\n' + msg.join('\n')); return; }
    const certNo = 'XW' + new Date().getFullYear() + Math.random().toString().slice(2,8);
    Store.addDegree({ studentId:stu.id, studentName:stu.name, major:stu.major, certNo, status:'待审批', grantDate:'' });
    navigate('degree');
  });
}

function approveDegree(id) {
  const d = Store.getById('degrees', id);
  const next = {'待审批':'院系通过','院系通过':'已授予'}[d.status];
  if (!next) return;
  if (confirm(`审批通过，状态改为"${next}"？`)) {
    const updates = { status: next };
    if (next === '已授予') updates.grantDate = new Date().toISOString().slice(0,10);
    Store.updateDegree(id, updates);
    // 同步更新学员状态
    if (next === '已授予') Store.updateStudent(d.studentId, { status: '已毕业' });
    navigate('degree');
  }
}

function showVerifyDegree() {
  const no = prompt('请输入证书编号进行查验：');
  if (!no) return;
  const deg = Store.getDegrees().find(d => d.certNo === no && d.status === '已授予');
  if (deg) alert(`查验通过！\n学员：${deg.studentName}\n专业：${deg.major}\n证书编号：${deg.certNo}\n授予日期：${deg.grantDate}`);
  else alert('未查询到该证书编号，或学位未授予');
}

function printDegree(id) {
  const d = Store.getById('degrees', id);
  const w = window.open('','','width=800,height=600');
  w.document.write(`<div style="text-align:center;padding:60px;font-family:serif;">
    <h1 style="color:#8b4513;margin-bottom:30px">硕 士 学 位 证 书</h1>
    <p style="font-size:18px;margin:15px 0">${d.studentName} 同学</p>
    <p style="margin:15px 0">专业：${d.major}</p>
    <p style="margin:15px 0">经学位评定委员会审核，授予硕士学位</p>
    <p style="margin-top:40px;color:#999;font-size:14px">证书编号：${d.certNo}</p>
    <p style="color:#999;font-size:14px">授予日期：${d.grantDate}</p></div>`);
}
