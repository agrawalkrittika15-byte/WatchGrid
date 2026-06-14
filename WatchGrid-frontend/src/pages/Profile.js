import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const styles = {
  page: { padding: '40px', maxWidth: '600px', margin: '0 auto' },
  card: {
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '20px',
    padding: '40px',
  },
  avatarWrapper: {
    position: 'relative',
    width: '90px',
    marginBottom: '20px',
    cursor: 'pointer',
  },
  avatar: {
    width: '90px',
    height: '90px',
    borderRadius: '50%',
    background: 'rgba(168, 85, 247, 0.15)',
    border: '2px solid #A855F7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    background: '#A855F7',
    borderRadius: '50%',
    width: '26px',
    height: '26px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    border: '2px solid #18181B',
  },
  name: { fontSize: '22px', fontWeight: '700', marginBottom: '4px' },
  email: { color: '#A1A1AA', fontSize: '14px', marginBottom: '32px' },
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
  successMsg: { color: '#A855F7', fontSize: '13px', textAlign: 'center', marginTop: '12px' },
  logoutBtn: {
    width: '100%',
    padding: '13px',
    marginTop: '12px',
    background: 'transparent',
    border: '1px solid #2A2A35',
    borderRadius: '12px',
    color: '#A1A1AA',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '14px',
    cursor: 'pointer',
    transition: '0.2s',
  },
};

export default function Profile() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preview, setPreview] = useState(null);
  const [success, setSuccess] = useState('');
  const [focused, setFocused] = useState('');
  const fileRef = useRef();
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setName(res.data.user.name);
        setEmail(res.data.user.email);
        if (res.data.user.profile_pic) {
          setPreview(`http://localhost:5000/${res.data.user.profile_pic}`);
        }
      } catch (err) {
        console.error('Profile fetch error:', err);
      }
    };
    fetchProfile();
  }, [token, navigate]);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
    const formData = new FormData();
    formData.append('profile_pic', file);
    try {
      await axios.post('http://localhost:5000/api/profile/upload-pic', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        }
      });
    } catch (err) {
      console.error('Upload error:', err);
    }
  };

  const handleSave = async () => {
    try {
      await axios.put(
        'http://localhost:5000/api/profile',
        { name, password: password || undefined },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Profile updated successfully!');
      setPassword('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Update error:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.page}>
      <h1 className="section-title" style={{ marginBottom: '30px' }}>
        My <span style={{ color: '#A855F7' }}>Profile</span>
      </h1>
      <div style={styles.card}>
        <div style={styles.avatarWrapper} onClick={() => fileRef.current.click()}>
          <div style={styles.avatar}>
            {preview
              ? <img src={preview} alt="profile" style={styles.avatarImg} />
              : '👤'
            }
          </div>
          <div style={styles.editBadge}>✏️</div>
        </div>
        <input
          type="file"
          accept="image/*"
          ref={fileRef}
          style={{ display: 'none' }}
          onChange={handleImageChange}
        />

        <p style={styles.name}>{name}</p>
        <p style={styles.email}>{email}</p>

        <label style={styles.label}>Update Name</label>
        <input
          style={{ ...styles.input, borderColor: focused === 'name' ? '#A855F7' : '#2A2A35' }}
          placeholder="New name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onFocus={() => setFocused('name')}
          onBlur={() => setFocused('')}
        />

        <label style={styles.label}>New Password</label>
        <input
          style={{ ...styles.input, borderColor: focused === 'password' ? '#A855F7' : '#2A2A35' }}
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onFocus={() => setFocused('password')}
          onBlur={() => setFocused('')}
        />

        <button
          className="btn-primary"
          style={{ width: '100%', padding: '13px' }}
          onClick={handleSave}
        >
          Save Changes
        </button>

        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>

        {success && <p style={styles.successMsg}>✓ {success}</p>}
      </div>
    </div>
  );
}