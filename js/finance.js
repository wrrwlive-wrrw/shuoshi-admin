// 财务管理模块
function renderFinance(el) {
  const finances = Store.getFinances();
  const paid = finances.filter(f => f.status === '已缴');
  const unpaid = finances.filter(f => f.status === '未缴');
  const totalPaid = paid.reduce((s, f) => s + f.amount, 0);
  const totalUnpaid = unpaid.reduce((s, f) => s + f.amount, 0);

  el.innerHTML += `
    <div class="stats-grid">
      <div class="stat-card"><div class="num num-green">¥${totalPaid.toLocaleString()}</div><div class="label">已收金额</div></div>
      <div class="stat-card"><div class="num num-red">¥${totalUnpaid.toLocaleString()}</div><div class="label">待收金额</div></div>
      <div class="stat-card"><div class="num">${paid.length}</div><div class="label">已缴人次</div></div>
      <div class="stat-card"><div class="num num-red">${unpaid.length}</div><div class="label">未缴人次</div></div>
    </div>
    <div class="card">
      <div class="toolbar">
        <button class="btn btn-primary" onclick="showAddBill()">+ 生成账单</button>
        <button class="btn btn-success" onclick="showBatchBill()">批量生成</button>
        <select class="filter-select" onchange="filterFinStatus(this.value)">
          <option value="">全部状态</option><option>已缴</option><option>未缴</option><option>部分缴纳</option>
        </select>
      </div>
      <div id="finTable">${renderFinTable(finances)}</div>
    </div>`;
}

function renderFinTable(list) {
  if (!list.length) return '<p style="color:#aaa;text-align:center;padding:40px">暂无财务记录</p>';
  return `<table><tr><th>学员</th><th>项目</th><th>金额</th><th>状态</th><th>缴费日期</th><th>操作</th></tr>
    ${list.map(f => `<tr><td>${f.studentName||'-'}</td><td>${f.item||'-'}</td>
      <td style="font-weight:600">¥${(f.amount||0).toLocaleString()}</td>
      <td><span class="badge ${f.status==='已缴'?'badge-green':f.status==='未缴'?'badge-red':'badge-orange'}">${f.status}</span></td>
      <td>${f.paidDate||'-'}</td>
      <td>${f.status!=='已缴'?`<button class="btn btn-sm btn-success" onclick="confirmPay('${f.id}')">确认缴费</button>`:''}
        <button class="btn btn-danger btn-sm" onclick="delFin('${f.id}')">删除</button></td>
    </tr>`).join('')}</table>`;
}

function filterFinStatus(s) {
  const list = s ? Store.getFinances().filter(f => f.status === s) : Store.getFinances();
  document.getElementById('finTable').innerHTML = renderFinTable(list);
}

function showAddBill() {
  const students = Store.getStudents();
  showModal('生成缴费账单', `
    <div class="form-group"><label>学员</label><select id="fStu">
      ${students.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
    <div class="form-row">
      <div class="form-group"><label>收费项目</label><input id="fItem" value="学费" placeholder="如：学费、教材费"></div>
      <div class="form-group"><label>金额（元）</label><input id="fAmt" type="number" placeholder="金额"></div>
    </div>`, () => {
    const stu = students.find(s=>s.id===document.getElementById('fStu').value);
    const amount = parseFloat(document.getElementById('fAmt').value)||0;
    if (!amount) { alert('请输入金额'); return; }
    Store.addFinance({ studentId:stu?.id, studentName:stu?.name, item:document.getElementById('fItem').value,
      amount, status:'未缴', paidDate:'' });
    navigate('finance');
  });
}

function showBatchBill() {
  const students = Store.getStudents().filter(s => s.status === '在读');
  if (!students.length) { alert('无在读学员'); return; }
  const amt = prompt(`为 ${students.length} 名在读学员批量生成学费账单，请输入金额：`);
  if (!amt) return;
  const amount = parseFloat(amt);
  if (!amount || amount <= 0) { alert('无效金额'); return; }
  students.forEach(s => {
    Store.addFinance({ studentId:s.id, studentName:s.name, item:'学费', amount, status:'未缴', paidDate:'' });
  });
  alert(`已为 ${students.length} 名学员生成账单`);
  navigate('finance');
}

function confirmPay(id) {
  if (confirm('确认该学员已缴费？')) {
    Store.updateFinance(id, { status:'已缴', paidDate:new Date().toISOString().slice(0,10) });
    navigate('finance');
  }
}

function delFin(id) { if(confirm('确定删除？')){Store.removeFinance(id);navigate('finance');} }
