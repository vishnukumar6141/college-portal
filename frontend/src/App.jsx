import { useState, useEffect } from 'react';

const API = import.meta.env.DEV ? 'http://localhost:5000/api' : '/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' | 'admin'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Student State
  const [timetable, setTimetable] = useState([]);

  // Admin / Faculty State
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    roll_no: '',
    department: 'CSE',
    username: '',
    password: '123',
  });

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setError('');
    setUsername('');
    setPassword('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, role: selectedRole }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setUser(data);
  };

  const fetchStudents = () => {
    fetch(`${API}/students?page=${page}&search=${encodeURIComponent(search)}&dept=${deptFilter}`)
      .then((res) => res.json())
      .then((data) => {
        setStudents(data.students);
        setTotalPages(data.totalPages);
        setTotalStudents(data.totalStudents);
      });
  };

  useEffect(() => {
    if (!user) return;
    if (user.role === 'student') {
      fetch(`${API}/timetable/${user.department}`)
        .then((res) => res.json())
        .then(setTimetable);
    } else if (user.role === 'admin') {
      fetchStudents();
    }
  }, [user, page, search, deptFilter]);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStudent),
    });
    if (res.ok) {
      setNewStudent({ name: '', roll_no: '', department: 'CSE', username: '', password: '123' });
      setShowAddForm(false);
      setPage(1);
      fetchStudents();
    } else {
      const data = await res.json();
      alert(data.error);
    }
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/students/${id}`, { method: 'DELETE' });
    fetchStudents();
  };

  // 1. LOGIN VIEW
  if (!user) {
    return (
      <div style={styles.pageBg}>
        <div style={styles.loginWrapper}>
          <div style={styles.loginCard}>
            {/* Brand Badge */}
            <div style={styles.logoBox}>
              <span style={styles.logoText}>ABC Institute</span>
            </div>

            <h1 style={styles.welcomeHeading}>Welcome!</h1>
            <p style={styles.welcomeSub}>
              Please sign in to access the academic &amp; campus portal.
            </p>

            {/* Two-Role Segmented Switcher */}
            <div style={styles.roleTabsContainer}>
              <button
                type="button"
                onClick={() => handleRoleSwitch('student')}
                style={selectedRole === 'student' ? styles.activeRoleTab : styles.inactiveRoleTab}
              >
                STUDENT
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                style={selectedRole === 'admin' ? styles.activeRoleTab : styles.inactiveRoleTab}
              >
                ADMIN / FACULTY
              </button>
            </div>

            <form onSubmit={handleLogin}>
              <label style={styles.fieldLabel}>
                {selectedRole === 'student' ? 'Student ID' : 'Faculty / Admin ID'}
              </label>
              <input
                style={styles.inputField}
                placeholder={
                  selectedRole === 'student'
                    ? 'Student ID Here (e.g. stu1)'
                    : 'Admin ID Here (e.g. admin)'
                }
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />

              <label style={styles.fieldLabel}>Password</label>
              <div style={styles.passwordWrapper}>
                <input
                  style={styles.passwordInput}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={selectedRole === 'student' ? '•••••••• (123)' : '•••••••• (admin123)'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.eyeBtn}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              {error && <p style={styles.errorText}>{error}</p>}

              <button style={styles.darkSignInBtn} type="submit">
                Sign In →
              </button>
            </form>
          </div>

          <div style={styles.footerCopyright}>
            © 2026 ABC Institute of Technology. All Rights Reserved.
          </div>
        </div>
      </div>
    );
  }

  // 2. LOGGED-IN DASHBOARD VIEW
  return (
    <div style={styles.pageBg}>
      <div style={styles.dashboardContainer}>
        {/* Top Navbar */}
        <div style={styles.navbar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={styles.miniLogo}>ABC</div>
            <div>
              <h2 style={{ margin: 0, color: '#0f172a', fontSize: '19px' }}>
                Welcome, {user.name}
              </h2>
              <span style={styles.rolePill}>
                {user.role === 'student' ? 'STUDENT PORTAL' : 'ADMIN / FACULTY CONSOLE'}
              </span>
            </div>
          </div>
          <button
            style={styles.logoutBtn}
            onClick={() => {
              setUser(null);
              setPage(1);
              setSearch('');
              setDeptFilter('ALL');
            }}
          >
            Sign Out
          </button>
        </div>

        {/* STUDENT DASHBOARD */}
        {user.role === 'student' && (
          <div style={styles.card}>
            <div style={styles.statsGrid4}>
              <div style={styles.statBox}>
                <span style={styles.statLabel}>ROLL NUMBER</span>
                <strong style={styles.statValue}>{user.roll_no}</strong>
              </div>
              <div style={styles.statBox}>
                <span style={styles.statLabel}>DEPARTMENT</span>
                <strong style={styles.statValue}>{user.department}</strong>
              </div>
              <div style={styles.statBox}>
                <span style={styles.statLabel}>ATTENDANCE</span>
                <strong style={{ ...styles.statValue, color: '#16a34a' }}>
                  {user.attendance || '92%'}
                </strong>
              </div>
              <div style={styles.statBox}>
                <span style={styles.statLabel}>CURRENT CGPA</span>
                <strong style={{ ...styles.statValue, color: '#1d4ed8' }}>
                  {user.cgpa || '8.6'}
                </strong>
              </div>
            </div>

            <h3 style={styles.sectionTitle}>Weekly Class Timetable</h3>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Day</th>
                  <th style={styles.th}>9:00 - 10:00</th>
                  <th style={styles.th}>10:00 - 11:00</th>
                  <th style={styles.th}>11:00 - 12:00</th>
                </tr>
              </thead>
              <tbody>
                {timetable.map((row) => (
                  <tr key={row.id}>
                    <td style={{ ...styles.td, fontWeight: '600', color: '#1d4ed8' }}>{row.day}</td>
                    <td style={styles.td}>{row.slot_1}</td>
                    <td style={styles.td}>{row.slot_2}</td>
                    <td style={styles.td}>{row.slot_3}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ADMIN / FACULTY DASHBOARD */}
        {user.role === 'admin' && (
          <div style={styles.card}>
            <div style={styles.toolbarHeader}>
              <div>
                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '18px' }}>Student Records</h3>
                <span style={{ fontSize: '13px', color: '#64748b' }}>
                  Total Matching Students: <strong>{totalStudents}</strong>
                </span>
              </div>
              <button
                style={styles.darkSmallBtn}
                onClick={() => setShowAddForm(!showAddForm)}
              >
                {showAddForm ? '✕ Close Form' : '+ Add Student'}
              </button>
            </div>

            {/* Collapsible Add Student Form */}
            {showAddForm && (
              <form onSubmit={handleAddStudent} style={styles.addFormBox}>
                <input
                  style={styles.smallInput}
                  placeholder="Full Name"
                  required
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                />
                <input
                  style={styles.smallInput}
                  placeholder="Roll No (e.g. CS105)"
                  required
                  value={newStudent.roll_no}
                  onChange={(e) => setNewStudent({ ...newStudent, roll_no: e.target.value })}
                />
                <select
                  style={styles.smallInput}
                  value={newStudent.department}
                  onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
                >
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="MECH">MECH</option>
                </select>
                <input
                  style={styles.smallInput}
                  placeholder="Student ID"
                  required
                  value={newStudent.username}
                  onChange={(e) => setNewStudent({ ...newStudent, username: e.target.value })}
                />
                <button style={styles.saveBtn} type="submit">Save</button>
              </form>
            )}

            {/* Search & Department Filter */}
            <div style={styles.filterBar}>
              <input
                style={styles.searchInput}
                placeholder="Search by student name or roll number..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
              <select
                style={styles.selectInput}
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">All Departments</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="MECH">MECH</option>
              </select>
            </div>

            {/* Table */}
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Roll No</th>
                  <th style={styles.th}>Student Name</th>
                  <th style={styles.th}>Dept</th>
                  <th style={styles.th}>CGPA</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ ...styles.td, textAlign: 'center', color: '#94a3b8' }}>
                      No matching student records found.
                    </td>
                  </tr>
                ) : (
                  students.map((stu) => (
                    <tr key={stu.id}>
                      <td style={{ ...styles.td, fontWeight: '600', color: '#0f172a' }}>{stu.roll_no}</td>
                      <td style={styles.td}>{stu.name}</td>
                      <td style={styles.td}>
                        <span style={styles.deptBadge}>{stu.department}</span>
                      </td>
                      <td style={styles.td}>{stu.cgpa || '8.5'}</td>
                      <td style={styles.td}>
                        <button
                          style={styles.deleteBtn}
                          onClick={() => handleDelete(stu.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Previous / Next Controls */}
            <div style={styles.pagination}>
              <button
                style={page <= 1 ? styles.disabledBtn : styles.darkSmallBtn}
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Previous
              </button>
              <span style={styles.pageIndicator}>
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                style={page >= totalPages ? styles.disabledBtn : styles.darkSmallBtn}
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  pageBg: {
    minHeight: '100vh',
    width: '100vw',
    background: '#f5f7fb',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: "'Inter', 'Segoe UI', Roboto, sans-serif",
    padding: '24px',
    boxSizing: 'border-box',
  },
  loginWrapper: {
    width: '100%',
    maxWidth: '430px',
  },
  loginCard: {
    background: '#ffffff',
    borderRadius: '20px',
    padding: '38px 34px',
    boxShadow: '0 12px 32px rgba(15, 23, 42, 0.06)',
    border: '1px solid #f1f5f9',
  },
  logoBox: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '12px 20px',
    background: '#ffffff',
    borderRadius: '14px',
    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.07)',
    border: '1px solid #f1f5f9',
    marginBottom: '22px',
  },
  logoText: {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: '21px',
    fontWeight: '700',
    color: '#1e3a8a',
    letterSpacing: '-0.02em',
  },
  welcomeHeading: {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: '28px',
    fontWeight: '700',
    color: '#0f172a',
    margin: '0 0 8px 0',
  },
  welcomeSub: {
    fontSize: '14px',
    color: '#64748b',
    margin: '0 0 24px 0',
  },
  roleTabsContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    background: '#f1f5f9',
    padding: '4px',
    borderRadius: '10px',
    marginBottom: '22px',
  },
  activeRoleTab: {
    background: '#ffffff',
    color: '#0f172a',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.04em',
    cursor: 'pointer',
    boxShadow: '0 1px 4px rgba(15, 23, 42, 0.08)',
  },
  inactiveRoleTab: {
    background: 'transparent',
    color: '#64748b',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.04em',
    cursor: 'pointer',
  },
  fieldLabel: {
    display: 'block',
    fontSize: '13px',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '7px',
  },
  inputField: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    color: '#0f172a',
    background: '#ffffff',
    boxSizing: 'border-box',
    marginBottom: '18px',
    outline: 'none',
  },
  passwordWrapper: {
    position: 'relative',
    marginBottom: '22px',
  },
  passwordInput: {
    width: '100%',
    padding: '12px 42px 12px 14px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    color: '#0f172a',
    background: '#ffffff',
    boxSizing: 'border-box',
    outline: 'none',
  },
  eyeBtn: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#94a3b8',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  darkSignInBtn: {
    width: '100%',
    padding: '13px',
    background: '#0f172a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  errorText: {
    color: '#dc2626',
    fontSize: '13px',
    margin: '-10px 0 14px 0',
  },
  footerCopyright: {
    marginTop: '18px',
    paddingTop: '14px',
    borderTop: '1px solid #e2e8f0',
    fontSize: '12px',
    color: '#94a3b8',
    textAlign: 'left',
  },
  dashboardContainer: { width: '100%', maxWidth: '840px' },
  navbar: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '18px 24px',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  miniLogo: {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontWeight: '700',
    color: '#1e3a8a',
    fontSize: '18px',
    padding: '8px 14px',
    borderRadius: '10px',
    border: '1px solid #f1f5f9',
    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
  },
  rolePill: {
    display: 'inline-block',
    marginTop: '4px',
    background: '#f1f5f9',
    color: '#334155',
    fontSize: '11px',
    fontWeight: '700',
    padding: '2px 8px',
    borderRadius: '6px',
  },
  logoutBtn: {
    padding: '9px 16px',
    background: '#fee2e2',
    color: '#b91c1c',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
  },
  card: {
    background: '#ffffff',
    borderRadius: '18px',
    padding: '28px',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.05)',
  },
  statsGrid4: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '12px',
    marginBottom: '24px',
  },
  statBox: {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '14px',
  },
  statLabel: {
    display: 'block',
    fontSize: '11px',
    fontWeight: '700',
    color: '#64748b',
    marginBottom: '4px',
  },
  statValue: { fontSize: '18px', color: '#0f172a' },
  sectionTitle: { margin: '0 0 14px 0', color: '#0f172a', fontSize: '17px' },
  toolbarHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  darkSmallBtn: {
    padding: '9px 16px',
    background: '#0f172a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
  },
  addFormBox: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr 0.8fr 1.2fr auto',
    gap: '8px',
    background: '#f8fafc',
    padding: '12px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    marginBottom: '16px',
  },
  smallInput: {
    padding: '8px 10px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '13px',
    background: '#ffffff',
    color: '#0f172a',
  },
  saveBtn: {
    padding: '8px 14px',
    background: '#16a34a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  filterBar: { display: 'flex', gap: '12px', marginBottom: '16px' },
  searchInput: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    background: '#f8fafc',
    color: '#0f172a',
  },
  selectInput: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    background: '#f8fafc',
    color: '#0f172a',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    background: '#f8fafc',
    color: '#475569',
    fontSize: '13px',
    fontWeight: '700',
    padding: '12px 14px',
    textAlign: 'left',
    borderBottom: '2px solid #e2e8f0',
  },
  td: {
    padding: '12px 14px',
    borderBottom: '1px solid #f1f5f9',
    color: '#334155',
    fontSize: '14px',
  },
  deptBadge: {
    background: '#eff6ff',
    color: '#1e3a8a',
    padding: '3px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
  },
  deleteBtn: {
    padding: '5px 10px',
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '22px',
    paddingTop: '16px',
    borderTop: '1px solid #f1f5f9',
  },
  disabledBtn: {
    padding: '9px 16px',
    background: '#e2e8f0',
    color: '#94a3b8',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'not-allowed',
  },
  pageIndicator: { fontSize: '14px', color: '#475569' },
};