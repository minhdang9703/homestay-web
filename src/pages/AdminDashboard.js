import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    capacity: '',
    location: '',
    status: 'available'
  });

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'admin') {
      navigate('/');
      return;
    }
    fetchRooms();
  }, [navigate]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/rooms', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setRooms(data);
      } else {
        setError('Failed to fetch rooms');
      }
    } catch (err) {
      setError('An error occurred while fetching rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) return 'Room name is required';
    if (!formData.description.trim()) return 'Description is required';
    if (!formData.price || parseFloat(formData.price) <= 0) return 'Price must be greater than 0';
    if (!formData.capacity || parseInt(formData.capacity) <= 0) return 'Capacity must be greater than 0';
    if (!formData.location.trim()) return 'Location is required';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `/api/rooms/${editingId}` : '/api/rooms';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          capacity: parseInt(formData.capacity),
          location: formData.location,
          status: formData.status
        })
      });

      if (response.ok) {
        setError('');
        setFormData({ name: '', description: '', price: '', capacity: '', location: '', status: 'available' });
        setEditingId(null);
        setShowForm(false);
        fetchRooms();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to save room');
      }
    } catch (err) {
      setError('An error occurred while saving the room');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (room) => {
    setEditingId(room.id);
    setFormData({
      name: room.name,
      description: room.description,
      price: room.price,
      capacity: room.capacity,
      location: room.location,
      status: room.status
    });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/rooms/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        fetchRooms();
      } else {
        setError('Failed to delete room');
      }
    } catch (err) {
      setError('An error occurred while deleting the room');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: '', description: '', price: '', capacity: '', location: '', status: 'available' });
    setError('');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <button onClick={handleLogout} className="btn-logout">Logout</button>
      </header>

      <main className="admin-main">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Room Management</h2>
            {!showForm && (
              <button 
                onClick={() => setShowForm(true)} 
                className="btn-primary"
              >
                + Add New Room
              </button>
            )}
          </div>

          {showForm && (
            <div className="room-form-container">
              <h3>{editingId ? 'Edit Room' : 'Add New Room'}</h3>
              <form onSubmit={handleSubmit} className="room-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Room Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter room name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Price (per night) *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="Enter price"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Capacity *</label>
                    <input
                      type="number"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleChange}
                      placeholder="Number of guests"
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Location *</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter location"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select 
                      name="status" 
                      value={formData.status} 
                      onChange={handleChange}
                    >
                      <option value="available">Available</option>
                      <option value="unavailable">Unavailable</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter room description"
                    rows="4"
                  />
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    className="btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Room'}
                  </button>
                  <button 
                    type="button" 
                    onClick={handleCancel}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading && !showForm ? (
            <div className="loading">Loading rooms...</div>
          ) : (
            <div className="rooms-table-container">
              {rooms.length === 0 ? (
                <p className="no-rooms">No rooms found. Add your first room!</p>
              ) : (
                <table className="rooms-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Location</th>
                      <th>Price</th>
                      <th>Capacity</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map(room => (
                      <tr key={room.id}>
                        <td>{room.name}</td>
                        <td>{room.location}</td>
                        <td>${room.price.toFixed(2)}</td>
                        <td>{room.capacity} guests</td>
                        <td>
                          <span className={`status-badge status-${room.status}`}>
                            {room.status}
                          </span>
                        </td>
                        <td className="actions">
                          <button 
                            onClick={() => handleEdit(room)}
                            className="btn-edit"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(room.id)}
                            className="btn-delete"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
