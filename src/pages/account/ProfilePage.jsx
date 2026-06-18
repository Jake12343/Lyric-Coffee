import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <div className="account-section">
      <h2>My Profile</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div><label style={{ fontSize: 12, color: '#888' }}>First Name</label><p style={{ margin: '4px 0', fontWeight: 500 }}>{user.first_name}</p></div>
        <div><label style={{ fontSize: 12, color: '#888' }}>Last Name</label><p style={{ margin: '4px 0', fontWeight: 500 }}>{user.last_name}</p></div>
        <div><label style={{ fontSize: 12, color: '#888' }}>Email</label><p style={{ margin: '4px 0', fontWeight: 500 }}>{user.email}</p></div>
        {user.phone && <div><label style={{ fontSize: 12, color: '#888' }}>Phone</label><p style={{ margin: '4px 0', fontWeight: 500 }}>{user.phone}</p></div>}
        <div><label style={{ fontSize: 12, color: '#888' }}>Member Since</label><p style={{ margin: '4px 0', fontWeight: 500 }}>{new Date(user.created_at).toLocaleDateString()}</p></div>
      </div>
    </div>
  );
}
