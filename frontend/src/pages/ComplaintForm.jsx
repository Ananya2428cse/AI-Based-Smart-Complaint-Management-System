import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Sparkles, AlertCircle, CheckCircle, Info, Landmark } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ComplaintForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Water Supply');
  const [location, setLocation] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // AI preview state
  const [aiPreview, setAiPreview] = useState(null);

  // Auto-fill logged in user details
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  // Handle instant AI analysis preview
  const handleAIPreview = async () => {
    setErrorMsg('');
    setAiPreview(null);

    if (!title || !description) {
      setErrorMsg('Please enter both Title and Description before requesting AI Preview.');
      return;
    }

    setAiLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category, location }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAiPreview(data.data);
      } else {
        setErrorMsg(data.message || 'AI Preview failed to load.');
      }
    } catch (err) {
      setErrorMsg('Network error while connecting to AI Analyzer.');
    } finally {
      setAiLoading(false);
    }
  };

  // Submit Complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name || !email || !title || !description || !category || !location) {
      setErrorMsg('All fields are compulsory.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, title, description, category, location }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || 'Could not submit complaint.');
      }

      setSuccessMsg('Complaint stored successfully! AI has analyzed and routed your request.');
      
      // Clear form (or redirect to dashboard if logged in)
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);

    } catch (err) {
      setErrorMsg(err.message || 'Error occurred while saving complaint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div style={{ maxWidth: '850px', margin: '0 auto' }}>
        
        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <h1 className="dashboard-title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            Smart Complaint Registration
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Register your grievance. Our AI core will auto-route, prioritize, and initialize immediate resolution tracking.
          </p>
        </div>

        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            color: '#f87171',
            padding: '1rem',
            fontSize: '0.95rem',
            marginBottom: '2.0rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={20} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '12px',
            color: '#34d399',
            padding: '1rem',
            fontSize: '0.95rem',
            marginBottom: '2.0rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <CheckCircle size={20} />
            <span>{successMsg}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: aiPreview ? '1fr 1fr' : '1fr', gap: '2rem', transition: 'all 0.4s ease' }}>
          
          {/* Main Form */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlusCircle size={20} style={{ color: 'var(--primary)' }} />
              <span>Grievance Details</span>
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Complaint Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Water Supply">Water Supply</option>
                    <option value="Electricity">Electricity & Power</option>
                    <option value="Sanitation">Sanitation & Garbage</option>
                    <option value="Road Maintenance">Road Maintenance</option>
                    <option value="Public Safety">Public Safety</option>
                    <option value="General">Other / General</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Location / City</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Ghaziabad"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Complaint Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Summarize the core issue in a short title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Description</label>
                <textarea
                  className="form-textarea"
                  placeholder="Explain the complaint in detail. Be specific about dates, exact landmarks, or potential hazards..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={handleAIPreview}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  disabled={aiLoading}
                >
                  <Sparkles size={16} style={{ color: '#a78bfa' }} />
                  <span>{aiLoading ? 'Analyzing...' : 'AI Preview'}</span>
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1.5 }}
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Register Complaint'}
                </button>
              </div>
            </form>
          </div>

          {/* AI Analysis Preview (Displays on the side when analyzed!) */}
          {aiPreview && (
            <div className="glass-card" style={{ border: '1px solid rgba(139, 92, 246, 0.3)', animation: 'fadeIn 0.5s ease-out' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sparkles size={20} style={{ color: 'var(--accent-violet)' }} />
                  <span>Real-time AI Verdict</span>
                </h3>
                <span className={`badge ${
                  aiPreview.priority === 'Urgent' ? 'badge-priority-urgent' :
                  aiPreview.priority === 'High' ? 'badge-priority-high' :
                  aiPreview.priority === 'Medium' ? 'badge-priority-medium' : 'badge-priority-low'
                }`}>
                  {aiPreview.priority} Urgency
                </span>
              </div>

              <div className="ai-results-grid">
                <div className="ai-item-card glow-violet">
                  <div className="ai-label">
                    <Landmark size={14} />
                    <span>Target Route Department</span>
                  </div>
                  <div className="ai-value">{aiPreview.suggestedDepartment}</div>
                </div>

                <div className="ai-item-card glow-primary">
                  <div className="ai-label">
                    <Info size={14} />
                    <span>Summarized Issue</span>
                  </div>
                  <div className="ai-value" style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>
                    {aiPreview.complaintSummary}
                  </div>
                </div>

                <div className="ai-item-card glow-success">
                  <div className="ai-label success">
                    <span>Auto Acknowledgement Message</span>
                  </div>
                  <div className="ai-response-box" style={{ fontSize: '0.8rem', maxHeight: '150px' }}>
                    {aiPreview.aiAutoResponse}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>
                *This is an AI routing prediction. Values will be permanently saved on submission.
              </p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default ComplaintForm;
