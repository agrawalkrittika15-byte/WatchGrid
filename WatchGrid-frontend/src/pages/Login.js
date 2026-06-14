import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
  },
  card: {
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '20px',
    padding: '48px',
    width: '100%',
    maxWidth: '420px',
  },
  title: { fontSize: '26px', fontWeight: '700', marginBottom: '8px' },
  subtitle: { color: '#A1A1AA', fontSize: '14px', marginBottom: '32px' },
  label: { fontSize: '13px', color: '#A1A1AA', marginBottom: '8px', display: 'block' },
  input: {
    width: '100%',
    background: '#0F0F14',
    border: '1px solid #2A2A35',
    borderRadius: '10px',
    padding: '12px 16px',
    color: '#E4E4E7',
    fontSize: '14px',
    fontFamily: 'Poppins, sans-serif',
    outline: 'none',
    marginBottom: '20px',
    transition: '0.2s',
  },
  error: { color: '#F87171', fontSize: '13px', marginBottom: '16px' },
  footer: { textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#A1A1AA' },
};

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [focused, setFocused] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      setError('Please fill in all fields');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await axios.post('http://localhost:5000/api/auth/login', form);
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Welcome back 👋</h1>
        <p style={styles.subtitle}>Login to your WatchGrid account</p>

        {error && <p style={styles.error}>⚠ {error}</p>}

        <label style={styles.label}>Email</label>
        <input
          style={{ ...styles.input, borderColor: focused === 'email' ? '#A855F7' : '#2A2A35' }}
          type="email"
          placeholder="you@email.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          onFocus={() => setFocused('email')}
          onBlur={() => setFocused('')}
        />

        <label style={styles.label}>Password</label>
        <input
          style={{ ...styles.input, borderColor: focused === 'password' ? '#A855F7' : '#2A2A35' }}
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          onFocus={() => setFocused('password')}
          onBlur={() => setFocused('')}
        />

        <button
          className="btn-primary"
          style={{ width: '100%', padding: '13px' }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: '#A855F7', textDecoration: 'none' }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}