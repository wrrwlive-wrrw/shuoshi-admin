// 数据存储层 - LocalStorage CRUD
const Store = {
  _get(key) { return JSON.parse(localStorage.getItem('ms_' + key) || '[]'); },
  _set(key, data) { localStorage.setItem('ms_' + key, JSON.stringify(data)); },
  _id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
  _genStudentNo() { return 'MS' + new Date().getFullYear() + Math.random().toString().slice(2, 6); },

  // 通用 CRUD
  getList(key) { return this._get(key); },
  getById(key, id) { return this._get(key).find(item => item.id === id); },
  add(key, item) {
    const list = this._get(key);
    item.id = this._id();
    item.createdAt = new Date().toISOString();
    list.push(item);
    this._set(key, list);
    return item;
  },
  update(key, id, updates) {
    const list = this._get(key);
    const idx = list.findIndex(item => item.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    this._set(key, list);
    return list[idx];
  },
  remove(key, id) { this._set(key, this._get(key).filter(item => item.id !== id)); },

  // 招生
  getApplicants() { return this.getList('applicants'); },
  addApplicant(a) { return this.add('applicants', a); },
  updateApplicant(id, a) { return this.update('applicants', id, a); },
  removeApplicant(id) { this.remove('applicants', id); },

  // 学员
  getStudents() { return this.getList('students'); },
  addStudent(s) { s.studentNo = this._genStudentNo(); return this.add('students', s); },
  updateStudent(id, s) { return this.update('students', id, s); },
  removeStudent(id) { this.remove('students', id); },

  // 课程
  getCourses() { return this.getList('courses'); },
  addCourse(c) { return this.add('courses', c); },
  updateCourse(id, c) { return this.update('courses', id, c); },
  removeCourse(id) { this.remove('courses', id); },

  // 成绩
  getGrades() { return this.getList('grades'); },
  addGrade(g) { return this.add('grades', g); },
  updateGrade(id, g) { return this.update('grades', id, g); },
  removeGrade(id) { this.remove('grades', id); },

  // 考试
  getExams() { return this.getList('exams'); },
  addExam(e) { return this.add('exams', e); },
  updateExam(id, e) { return this.update('exams', id, e); },
  removeExam(id) { this.remove('exams', id); },

  // 导师
  getSupervisors() { return this.getList('supervisors'); },
  addSupervisor(s) { return this.add('supervisors', s); },
  updateSupervisor(id, s) { return this.update('supervisors', id, s); },
  removeSupervisor(id) { this.remove('supervisors', id); },

  // 论文
  getTheses() { return this.getList('theses'); },
  addThesis(t) { return this.add('theses', t); },
  updateThesis(id, t) { return this.update('theses', id, t); },
  removeThesis(id) { this.remove('theses', id); },

  // 学位
  getDegrees() { return this.getList('degrees'); },
  addDegree(d) { return this.add('degrees', d); },
  updateDegree(id, d) { return this.update('degrees', id, d); },

  // 财务
  getFinances() { return this.getList('finances'); },
  addFinance(f) { return this.add('finances', f); },
  updateFinance(id, f) { return this.update('finances', id, f); },
  removeFinance(id) { this.remove('finances', id); },

  // 用户
  getUsers() { return this.getList('users'); },
  addUser(u) { return this.add('users', u); },
  updateUser(id, u) { return this.update('users', id, u); },
  removeUser(id) { this.remove('users', id); },
  getCurrentUser() { const u = localStorage.getItem('ms_currentUser'); return u ? JSON.parse(u) : null; },
  setCurrentUser(u) { localStorage.setItem('ms_currentUser', JSON.stringify(u)); },
  logout() { localStorage.removeItem('ms_currentUser'); },

  initDefault() {
    const users = this.getUsers();
    if (users.length === 0 || !users[0].username) {
      this._set('users', []);
      this.addUser({ name: '管理员', role: '管理员', username: 'admin', password: 'admin123' });
      this.addUser({ name: '张教务', role: '教务人员', username: 'zhang', password: '123456' });
      this.addUser({ name: '李财务', role: '财务人员', username: 'li', password: '123456' });
    }
  },
};
