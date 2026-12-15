import React, { useState, useEffect } from 'react';

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:4000" : "https://winova-wbul.onrender.com");

export default function Dashboard({ user, onLogout }) {
  const isAdmin = user?.role === 'Admin';
  const [staffList, setStaffList] = useState([]);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [newStaff, setNewStaff] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', role: 'Staff' });
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ stock: 0, low: 0, orders: 0, recipes: 0 });

  // Load user list and ChemStock statistics from the backend
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const token = localStorage.getItem('winova_token');
        const [usersRes, stockRes, ordersRes, recipesRes] = await Promise.all([
          isAdmin ? fetch(`${API_URL}/api/auth/users`, {
            headers: { Authorization: `Bearer ${token || ''}` }
          }) : Promise.resolve(null),
          fetch(`${API_URL}/api/stock`),
          fetch(`${API_URL}/api/orders`),
          fetch(`${API_URL}/api/recipes`)
        ]);

        if (usersRes?.ok) {
          const users = await usersRes.json();
          setStaffList(users
            .filter(u => String(u._id || u.id) !== String(user?.id))
            .map(u => ({ id: u._id || u.id, ...u })));
        }

        const stockData = stockRes.ok ? await stockRes.json() : [];
        const ordersData = ordersRes.ok ? await ordersRes.json() : [];
        const recipesData = recipesRes.ok ? await recipesRes.json() : [];

        const lowCount = stockData.filter(item => Number(item.qty) < Number(item.minStock)).length;

        setStats({
          stock: stockData.length,
          low: lowCount,
          orders: ordersData.filter(o => o.stage !== 'completed').length,
          recipes: recipesData.length
        });
      } catch (err) {
        console.error('Dashboard data load failed', err);
      }
    };

    void loadDashboardData();
  }, [isAdmin, user?.id]);

  // Add staff member
  const handleAddStaff = async () => {
    if (!isAdmin) return;
    if (!newStaff.firstName || !newStaff.lastName || !newStaff.email || !newStaff.password) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('winova_token') || ''}`
        },
        body: JSON.stringify(newStaff)
      });

      const data = await response.json();
      if (response.ok) {
        setStaffList([...staffList, { id: data.user.id, ...data.user }]);
        setNewStaff({ firstName: '', lastName: '', email: '', phone: '', password: '', role: 'Staff' });
        setShowAddStaff(false);
        alert('Staff member added successfully!');
      } else {
        alert('Error: ' + (data.message || 'Failed to add staff'));
      }
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete staff member
  const handleDeleteStaff = async (staffId, staffEmail) => {
    if (!isAdmin) return;
    if (!window.confirm(`Delete ${staffEmail}?`)) return;

    try {
      const response = await fetch(`${API_URL}/api/auth/users/${staffId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('winova_token') || ''}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Unable to delete staff member');
      }

      setStaffList(staffList.filter(s => s.id !== staffId));
      alert('Staff member deleted successfully!');
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const initials = ((user?.firstName?.[0] || "") + (user?.lastName?.[0] || "")).toUpperCase() || "S";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{margin:0;padding:0;box-sizing:border-box;}
        :root{--g:#1a6b4a;--gd:#0f4a32;--gl:#e8f5ee;--acc:#f5a623;--off:#f8f9f4;--tx:#1c2b20;--mu:#5a6e60;--br:#d4e2d8;}
        .dash-wrap{min-height:100vh;background:var(--off);font-family:'DM Sans',sans-serif;}

        /* DASH NAV */
        .dn{background:var(--gd);padding:0 5%;height:64px;display:flex;align-items:center;justify-content:space-between;}
        .dn-logo{font-family:'Playfair Display',serif;font-size:18px;color:#fff;font-weight:700;}
        .dn-logo span{color:var(--acc);}
        .dn-right{display:flex;align-items:center;gap:12px;}
        .u-pill{background:rgba(255,255,255,.1);border-radius:20px;padding:5px 14px 5px 5px;display:flex;align-items:center;gap:9px;}
        .u-av{width:30px;height:30px;border-radius:50%;background:var(--acc);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;}
        .u-name{font-size:13px;color:rgba(255,255,255,.9);font-weight:500;}
        .btn-lo{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;padding:6px 16px;border-radius:7px;font-size:13px;cursor:pointer;font-family:'DM Sans',sans-serif;}
        .btn-lo:hover{background:rgba(255,255,255,.18);}

        /* BODY */
        .db{padding:44px 5%;max-width:1080px;margin:0 auto;}
        .d-greet{font-family:'Playfair Display',serif;font-size:30px;font-weight:700;color:var(--gd);margin-bottom:5px;}
        .d-sub{font-size:14px;color:var(--mu);margin-bottom:36px;}

        /* CHEMSTOCK BANNER */
        .cs-banner{background:linear-gradient(135deg,var(--gd),var(--g));border-radius:18px;padding:36px;color:#fff;
          display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:28px;}
        .cs-left h2{font-family:'Playfair Display',serif;font-size:24px;font-weight:700;margin-bottom:7px;}
        .cs-left p{font-size:13px;opacity:.78;max-width:400px;line-height:1.6;}
        .btn-cs{background:var(--acc);color:#fff;border:none;padding:13px 28px;border-radius:11px;
          font-family:'DM Sans',sans-serif;font-size:15px;font-weight:700;cursor:pointer;transition:all .25s;white-space:nowrap;}
        .btn-cs:hover{background:#e0951a;transform:translateY(-2px);box-shadow:0 10px 28px rgba(245,166,35,.3);}

        /* STAT CARDS */
        .dc{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:18px;margin-bottom:28px;}
        .dcard{background:#fff;border:1px solid var(--br);border-radius:14px;padding:22px;}
        .dcard-icon{font-size:22px;margin-bottom:10px;}
        .dcard-num{font-family:'Playfair Display',serif;font-size:32px;font-weight:700;color:var(--gd);}
        .dcard-lbl{font-size:12px;color:var(--mu);margin-top:3px;}

        /* QUICK ACTIONS */
        .qa{background:#fff;border:1px solid var(--br);border-radius:14px;padding:26px;}
        .qa h3{font-weight:600;font-size:15px;color:var(--gd);margin-bottom:18px;}
        .qa-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;}
        .qa-btn{padding:13px;border:1px solid var(--br);border-radius:9px;background:var(--off);cursor:pointer;
          font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:var(--tx);transition:all .2s;}
        .qa-btn:hover{border-color:var(--g);background:var(--gl);color:var(--g);}

        /* USER CARD */
        .uc{background:#fff;border:1px solid var(--br);border-radius:14px;padding:26px;margin-top:20px;}
        .uc h3{font-weight:600;font-size:15px;color:var(--gd);margin-bottom:16px;}
        .uc-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--br);font-size:14px;}
        .uc-row:last-child{border-bottom:none;}
        .uc-lbl{color:var(--mu);}
        .uc-val{font-weight:500;color:var(--tx);}

        /* STAFF MANAGEMENT */
        .staff-section{background:#fff;border:1px solid var(--br);border-radius:14px;padding:26px;margin-top:20px;}
        .staff-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;}
        .staff-header h3{font-weight:600;font-size:15px;color:var(--gd);margin:0;}
        .btn-add-staff{background:var(--g);color:#fff;border:none;padding:8px 16px;border-radius:7px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;transition:all .2s;}
        .btn-add-staff:hover{background:var(--gd);}
        
        .staff-table{width:100%;border-collapse:collapse;margin-top:16px;}
        .staff-table th{background:var(--gl);padding:12px;text-align:left;font-size:12px;font-weight:600;color:var(--g);border-bottom:1px solid var(--br);}
        .staff-table td{padding:12px;border-bottom:1px solid var(--br);font-size:13px;}
        .staff-table tbody tr:hover{background:var(--off);}
        .staff-actions{display:flex;gap:8px;}
        .btn-delete{background:#e74c3c;color:#fff;border:none;padding:5px 12px;border-radius:5px;cursor:pointer;font-size:12px;font-weight:500;transition:all .2s;}
        .btn-delete:hover{background:#c0392b;}
        
        /* MODAL */
        .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;justify-content:center;align-items:center;z-index:9999;}
        .modal{background:#fff;border-radius:14px;padding:32px;max-width:450px;width:90%;}
        .modal h2{font-size:20px;font-weight:700;color:var(--gd);margin-bottom:20px;}
        .form-group{margin-bottom:16px;}
        .form-group label{display:block;font-size:13px;font-weight:500;color:var(--tx);margin-bottom:6px;}
        .form-group input{width:100%;padding:10px;border:1px solid var(--br);border-radius:7px;font-family:'DM Sans',sans-serif;font-size:13px;}
        .form-group input:focus{outline:none;border-color:var(--g);}
        .form-buttons{display:flex;gap:10px;margin-top:24px;}
        .btn-primary{background:var(--g);color:#fff;border:none;padding:10px 20px;border-radius:7px;cursor:pointer;font-weight:600;flex:1;transition:all .2s;}
        .btn-primary:hover{background:var(--gd);}
        .btn-secondary{background:var(--br);color:var(--tx);border:none;padding:10px 20px;border-radius:7px;cursor:pointer;font-weight:600;flex:1;transition:all .2s;}
        .btn-secondary:hover{background:#c4d5cc;}

      `}</style>

      <div className="dash-wrap">
        {/* Dash Nav */}
        <div className="dn">
          <div className="dn-logo" style={{display:'flex',alignItems:'center'}}>
            <img src="/logo.png" alt="Winova logo" style={{width:48,height:48,objectFit:'contain'}} />
          </div>
          <div className="dn-right">
            <div className="u-pill">
              <div className="u-av">{initials}</div>
              <div className="u-name">{user?.firstName} {user?.lastName}</div>
            </div>
            <button className="btn-lo" onClick={onLogout}>Sign Out</button>
          </div>
        </div>

        {/* Dashboard Body */}
        <div className="db">
          <div className="d-greet">Welcome back, {user?.firstName}! 👋</div>
          <div className="d-sub">{user?.role || "Staff"} · Winova Private Limited Internal Portal</div>

          {/* CHEMSTOCK BANNER */}
          <div className="cs-banner">
            <div className="cs-left">
              <h2>🧪 ChemiStock Inventory System</h2>
              <p>Access the ChemiStock portal to manage chemical inventory, track stock levels, generate reports, and maintain formulation records in real-time.</p>
            </div>
            <button className="btn-cs" onClick={() => {
              // Open ChemiStock in the same SPA at /chemstock
              window.location.href = "/chemstock";
            }}>
              Open ChemiStock →
            </button>
          </div>

          {/* Stat Cards */}
          <div className="dc">
            {[["📦", stats.stock || 0, "Stock Items"],["⚠️", stats.low || 0, "Low Stock Alerts"],["🧾", stats.orders || 0, "Pending Orders"],["📘", stats.recipes || 0, "Saved Recipes"]].map(([icon,num,lbl],i)=>(
              <div className="dcard" key={i}>
                <div className="dcard-icon">{icon}</div>
                <div className="dcard-num">{num}</div>
                <div className="dcard-lbl">{lbl}</div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="qa">
            <h3>Quick Actions</h3>
            <div className="qa-grid">
              {[
                [`📋 Inventory (${stats.stock})`, () => window.location.pathname = '/chemstock'],
                [`⚠️ Low Stock Alerts (${stats.low})`, () => window.location.pathname = '/chemstock'],
                [`📦 Pending Orders (${stats.orders})`, () => window.location.pathname = '/chemstock'],
                [`📘 Recipes (${stats.recipes})`, () => window.location.pathname = '/chemstock'],
                ...(isAdmin ? [['👥 Manage Staff', () => setShowAddStaff(true)]] : []),
                ['🚀 Open ChemiStock', () => window.location.pathname = '/chemstock']
              ].map(([label, action], i) => (
                <button className="qa-btn" key={i} onClick={action}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* User Info Card */}
          <div className="uc">
            <h3>Your Account</h3>
            <div className="uc-row"><span className="uc-lbl">Full Name</span><span className="uc-val">{user?.firstName} {user?.lastName}</span></div>
            <div className="uc-row"><span className="uc-lbl">Email</span><span className="uc-val">{user?.email}</span></div>
            <div className="uc-row"><span className="uc-lbl">Department</span><span className="uc-val">{user?.role}</span></div>
            <div className="uc-row"><span className="uc-lbl">Status</span><span className="uc-val" style={{color:"#1a6b4a",fontWeight:600}}>● Active</span></div>
          </div>

          {/* Staff Management - Only for Admin */}
          {user?.role === 'Admin' && (
            <div className="staff-section">
              <div className="staff-header">
                <h3>👥 Manage Staff Users</h3>
                <button className="btn-add-staff" onClick={() => setShowAddStaff(true)}>+ Add Staff</button>
              </div>

              {staffList.length === 0 ? (
                <p style={{color: 'var(--mu)', fontSize: '13px', margin: '20px 0'}}>No staff members yet. Click "Add Staff" to create one.</p>
              ) : (
                <table className="staff-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((staff) => (
                      <tr key={staff.id}>
                        <td>{staff.firstName} {staff.lastName}</td>
                        <td>{staff.email}</td>
                        <td>{staff.phone}</td>
                        <td><span style={{background: 'var(--gl)', color: 'var(--g)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px'}}>{staff.role}</span></td>
                        <td>
                          <div className="staff-actions">
                            <button className="btn-delete" onClick={() => handleDeleteStaff(staff.id, staff.email)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Add Staff Modal */}
          {isAdmin && showAddStaff && (
            <div className="modal-overlay" onClick={() => !loading && setShowAddStaff(false)}>
              <div className="modal" onClick={(e) => e.stopPropagation()}>
                <h2>Add New Staff Member</h2>
                
                <div className="form-group">
                  <label>First Name *</label>
                  <input 
                    type="text" 
                    value={newStaff.firstName}
                    onChange={(e) => setNewStaff({...newStaff, firstName: e.target.value})}
                    placeholder="John"
                  />
                </div>

                <div className="form-group">
                  <label>Last Name *</label>
                  <input 
                    type="text" 
                    value={newStaff.lastName}
                    onChange={(e) => setNewStaff({...newStaff, lastName: e.target.value})}
                    placeholder="Doe"
                  />
                </div>

                <div className="form-group">
                  <label>Email *</label>
                  <input 
                    type="email" 
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                    placeholder="john@winova.co.in"
                  />
                </div>

                <div className="form-group">
                  <label>Phone</label>
                  <input 
                    type="tel" 
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})}
                    placeholder="9876543210"
                  />
                </div>

                <div className="form-group">
                  <label>Role *</label>
                  <select
                    value={newStaff.role}
                    onChange={(e) => setNewStaff({...newStaff, role: e.target.value})}
                    style={{ width: '100%', padding: '10px', border: '1px solid var(--br)', borderRadius: '7px', fontFamily: 'DM Sans, sans-serif', fontSize: '13px' }}
                  >
                    <option value="Staff">Staff</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Password *</label>
                  <input 
                    type="password" 
                    value={newStaff.password}
                    onChange={(e) => setNewStaff({...newStaff, password: e.target.value})}
                    placeholder="Enter secure password"
                  />
                </div>

                <div className="form-buttons">
                  <button 
                    className="btn-primary" 
                    onClick={handleAddStaff}
                    disabled={loading}
                  >
                    {loading ? 'Adding...' : 'Add Staff'}
                  </button>
                  <button 
                    className="btn-secondary" 
                    onClick={() => setShowAddStaff(false)}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
