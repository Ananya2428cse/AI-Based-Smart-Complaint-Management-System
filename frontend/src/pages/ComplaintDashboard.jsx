import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  Sparkles,
  MapPin,
  Clock,
  Trash2,
  AlertTriangle,
  FileText,
  TrendingUp,
  Activity,
  Layers,
  X,
  MessageSquare,
  Bookmark
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ComplaintDashboard = () => {
  const { token } = useAuth();

  // State
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [activeComplaint, setActiveComplaint] = useState(null); // Selected complaint for AI modal
  const [toast, setToast] = useState(null);

  // Stats Counters
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    progress: 0,
    resolved: 0,
  });

  // Fetch Complaints
  const fetchComplaints = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/api/complaints`;
      if (selectedCategory) {
        url += `?category=${encodeURIComponent(selectedCategory)}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to retrieve complaints.');
      
      let data = await res.json();
      
      // If there's local typing in searchLocation, we can do client-side filter or search-query
      if (searchLocation) {
        data = data.filter(c => c.location.toLowerCase().includes(searchLocation.toLowerCase()));
      }

      setComplaints(data);
      calculateStats(data);
    } catch (err) {
      showToast(err.message || 'Error loading complaints', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Perform AJAX query for Location search directly on backend
  const handleLocationSearch = async (val) => {
    setSearchLocation(val);
    if (!val) {
      fetchComplaints();
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/complaints/search?location=${encodeURIComponent(val)}`);
      if (res.ok) {
        let data = await res.json();
        // apply category filter if present
        if (selectedCategory) {
          data = data.filter(c => c.category === selectedCategory);
        }
        setComplaints(data);
        calculateStats(data);
      }
    } catch (err) {
      console.error('Search failed:', err);
    }
  };

  // Calculate statistics
  const calculateStats = (list) => {
    const total = list.length;
    const pending = list.filter((c) => c.status === 'Pending').length;
    const progress = list.filter((c) => c.status === 'In Progress').length;
    const resolved = list.filter((c) => c.status === 'Resolved').length;
    setStats({ total, pending, progress, resolved });
  };

  // Fetch on mount and when filter changes
  useEffect(() => {
    fetchComplaints();
  }, [selectedCategory]);

  // Show Toast
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Update Complaint Status
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/api/complaints/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Status update failed.');

      // Update in state locally
      setComplaints((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status: newStatus } : c))
      );

      // Recalculate stats with the updated list
      calculateStats(
        complaints.map((c) => (c._id === id ? { ...c, status: newStatus } : c))
      );

      showToast(`Complaint status set to: ${newStatus}`);

      // If active modal is open, update its state
      if (activeComplaint && activeComplaint._id === id) {
        setActiveComplaint((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Delete Complaint
  const handleDelete = async (id, e) => {
    e.stopPropagation(); // prevent opening AI modal
    if (!window.confirm('Are you sure you want to permanently remove this complaint?')) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/complaints/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Deletion failed.');

      setComplaints((prev) => prev.filter((c) => c._id !== id));
      calculateStats(complaints.filter((c) => c._id !== id));
      showToast('Complaint removed successfully');

      if (activeComplaint && activeComplaint._id === id) {
        setActiveComplaint(null);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="main-content">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast-error' : ''}`}>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header section */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Citizen Grievance Hub</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Monitor unresolved tasks, track AI route routing, and examine AI predictions.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Auto Refresh</span>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 8px var(--success)' }}></div>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--primary)' }}>
          <div style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
            <Layers size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Total Cases</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.total}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--warning)' }}>
          <div style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Pending</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fbbf24' }}>{stats.pending}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--accent-violet)' }}>
          <div style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-violet)' }}>
            <Activity size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>In Progress</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#a78bfa' }}>{stats.progress}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--success)' }}>
          <div style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Resolved</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#34d399' }}>{stats.resolved}</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-wrapper">
          <Search className="search-icon" />
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search complaints by location (e.g. Ghaziabad)..."
            value={searchLocation}
            onChange={(e) => handleLocationSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} style={{ color: 'var(--text-secondary)' }} />
          <select
            className="form-select filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Water Supply">Water Supply</option>
            <option value="Electricity">Electricity & Power</option>
            <option value="Sanitation">Sanitation & Garbage</option>
            <option value="Road Maintenance">Road Maintenance</option>
            <option value="Public Safety">Public Safety</option>
            <option value="General">General / Other</option>
          </select>
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 0' }}>
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Syncing complaints database...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="glass-card empty-state">
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <FileText className="empty-icon" />
          </div>
          <h3>No Complaints Found</h3>
          <p style={{ marginTop: '0.5rem', fontSize: '0.95rem' }}>
            There are no registered issues matching your filters.
          </p>
        </div>
      ) : (
        <div className="complaints-grid">
          {complaints.map((complaint) => (
            <div
              key={complaint._id}
              className="glass-card complaint-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveComplaint(complaint)}
            >
              <div>
                <div className="card-badge-row">
                  <span className="badge badge-category">{complaint.category}</span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <span className={`badge ${
                      complaint.priority === 'Urgent' ? 'badge-priority-urgent' :
                      complaint.priority === 'High' ? 'badge-priority-high' :
                      complaint.priority === 'Medium' ? 'badge-priority-medium' : 'badge-priority-low'
                    }`}>
                      {complaint.priority}
                    </span>
                    <span className={`badge ${
                      complaint.status === 'Resolved' ? 'badge-status-resolved' :
                      complaint.status === 'In Progress' ? 'badge-status-progress' : 'badge-status-pending'
                    }`}>
                      {complaint.status}
                    </span>
                  </div>
                </div>

                <h3 className="complaint-title">{complaint.title}</h3>
                <p className="complaint-desc">{complaint.description}</p>
              </div>

              <div>
                <div className="card-meta">
                  <div className="card-meta-item">
                    <MapPin size={14} style={{ color: 'var(--primary)' }} />
                    <span>{complaint.location}</span>
                  </div>
                  <div className="card-meta-item">
                    <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                  <div style={{ flex: 1.5 }}>
                    <select
                      className="form-select"
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                      value={complaint.status}
                      onChange={(e) => handleStatusUpdate(complaint._id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <button
                    className="btn btn-secondary card-action-btn"
                    style={{ flex: 1, padding: '0.4rem', border: '1px solid rgba(139, 92, 246, 0.2)', color: '#c084fc' }}
                    onClick={() => setActiveComplaint(complaint)}
                  >
                    <Sparkles size={14} />
                    <span>AI Report</span>
                  </button>

                  <button
                    className="btn btn-danger"
                    style={{ padding: '0.4rem', borderRadius: '8px' }}
                    onClick={(e) => handleDelete(complaint._id, e)}
                    title="Delete Complaint"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Analysis Result Display Modal! */}
      {activeComplaint && (
        <div className="modal-overlay" onClick={() => setActiveComplaint(null)}>
          <div className="glass-card modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveComplaint(null)}>
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-category">{activeComplaint.category}</span>
              <span className={`badge ${
                activeComplaint.priority === 'Urgent' ? 'badge-priority-urgent' :
                activeComplaint.priority === 'High' ? 'badge-priority-high' :
                activeComplaint.priority === 'Medium' ? 'badge-priority-medium' : 'badge-priority-low'
              }`}>
                {activeComplaint.priority} Urgency
              </span>
              <span className={`badge ${
                activeComplaint.status === 'Resolved' ? 'badge-status-resolved' :
                activeComplaint.status === 'In Progress' ? 'badge-status-progress' : 'badge-status-pending'
              }`}>
                {activeComplaint.status}
              </span>
            </div>

            <h2 className="modal-title" style={{ fontSize: '1.6rem', marginTop: '0.5rem', borderBottom: '1px solid var(--panel-border)', paddingBottom: '0.75rem' }}>
              Grievance AI Analysis Audit
            </h2>

            <div style={{ margin: '1rem 0' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em' }}>
                Citizen Information
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                {activeComplaint.name} ({activeComplaint.email})
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                <MapPin size={14} style={{ color: 'var(--primary)' }} />
                <span>{activeComplaint.location}</span>
                <span style={{ margin: '0 0.5rem' }}>|</span>
                <span>Submitted: {new Date(activeComplaint.createdAt).toLocaleString()}</span>
              </div>
            </div>

            <div style={{ margin: '1.25rem 0' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
                Original Complaint
              </div>
              <h4 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                {activeComplaint.title}
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: 1.5, background: 'rgba(0,0,0,0.2)', padding: '0.85rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                {activeComplaint.description}
              </p>
            </div>

            {/* AI Predictions */}
            <div style={{ borderTop: '1px dashed var(--panel-border)', paddingTop: '1.25rem', marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem' }}>
                <Sparkles size={18} style={{ color: 'var(--accent-violet)' }} />
                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--accent-violet)', fontWeight: 800, letterSpacing: '0.05em' }}>
                  AI Core Audit Reports
                </span>
              </div>

              <div className="ai-results-grid">
                <div className="ai-item-card glow-violet" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div className="ai-label">
                      <Bookmark size={12} />
                      <span>Assigned Public Department</span>
                    </div>
                    <div className="ai-value" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                      {activeComplaint.suggestedDepartment}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', borderRadius: '4px', background: 'rgba(139, 92, 246, 0.1)', color: '#c084fc', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                    Auto Routed
                  </div>
                </div>

                <div className="ai-item-card glow-primary">
                  <div className="ai-label">
                    <FileText size={12} />
                    <span>AI Synthesized Summary</span>
                  </div>
                  <div className="ai-value" style={{ fontSize: '0.925rem', lineHeight: 1.4, color: 'var(--text-primary)' }}>
                    {activeComplaint.complaintSummary}
                  </div>
                </div>

                <div className="ai-item-card glow-success">
                  <div className="ai-label success">
                    <MessageSquare size={12} />
                    <span>Auto-Generated User Response</span>
                  </div>
                  <div className="ai-response-box">
                    {activeComplaint.aiAutoResponse}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginTop: '1.5rem', borderTop: '1px solid var(--panel-border)', paddingTop: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status Action:</span>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '0.4rem 1.5rem 0.4rem 0.75rem', fontSize: '0.85rem' }}
                  value={activeComplaint.status}
                  onChange={(e) => handleStatusUpdate(activeComplaint._id, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <button className="btn btn-secondary" onClick={() => setActiveComplaint(null)}>
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ComplaintDashboard;
