import './App.css';
import React, { useState, useEffect } from 'react';
import Axios from 'axios';

function App() {
  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [position, setPosition] = useState("");
  const [ctc, setCtc] = useState("");
  const [newCtc, setNewCtc] = useState("");
  
  // Employee list and UI state
  const [employeeList, setEmployeeList] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notification, setNotification] = useState({ message: "", type: "", isVisible: false });

  // Form validation
  const [errors, setErrors] = useState({});

  const positions = [
    "Software Engineer", "Senior Developer", "Team Lead", "Project Manager",
    "UI/UX Designer", "Data Analyst", "DevOps Engineer", "QA Engineer",
    "Product Manager", "Business Analyst", "System Administrator"
  ];

  // Validation function
  const validateForm = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Email is invalid";
    if (!age || age < 18 || age > 100) newErrors.age = "Age must be between 18-100";
    if (!position) newErrors.position = "Position is required";
    if (!ctc || ctc < 0) newErrors.ctc = "CTC must be positive";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type, isVisible: true });
    setTimeout(() => setNotification({ message: "", type: "", isVisible: false }), 3000);
  };

  const addEmployee = () => {
    if (!validateForm()) return;

    const employeeData = {
      name: name.trim(),
      email: email.trim(),
      age: parseInt(age),
      position,
      ctc: parseFloat(ctc)
    };

    Axios.post('http://localhost:3001/create/', employeeData)
      .then(() => {
        setEmployeeList([...employeeList, { ...employeeData, id: Date.now() }]);
        resetForm();
        showNotification("Employee added successfully!");
        getEmployees();
      })
      .catch((error) => {
        showNotification("Error adding employee: " + error.message, "error");
      });
  };

  const updateEmployee = (id) => {
    if (!newCtc || newCtc < 0) {
      showNotification("Please enter a valid CTC", "error");
      return;
    }

    Axios.put('http://localhost:3001/update', { ctc: newCtc, id })
      .then(() => {
        setEmployeeList(employeeList.map((val) => 
          val.id === id ? { ...val, ctc: parseFloat(newCtc) } : val
        ));
        setNewCtc("");
        showNotification("CTC updated successfully!");
      })
      .catch((error) => {
        showNotification("Error updating employee: " + error.message, "error");
      });
  };

  const deleteEmployee = (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      Axios.delete(`http://localhost:3001/delete/${id}`)
        .then(() => {
          setEmployeeList(employeeList.filter((val) => val.id !== id));
          showNotification("Employee deleted successfully!");
        })
        .catch((error) => {
          showNotification("Error deleting employee: " + error.message, "error");
        });
    }
  };

  const getEmployees = () => {
    Axios.get('http://localhost:3001/employees')
      .then((response) => {
        setEmployeeList(response.data);
      })
      .catch((error) => {
        showNotification("Error fetching employees: " + error.message, "error");
      });
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setAge("");
    setPosition("");
    setCtc("");
    setErrors({});
  };

  const handleEdit = (employee) => {
    setEditingId(employee.id);
    setName(employee.name);
    setEmail(employee.email);
    setAge(employee.age.toString());
    setPosition(employee.position);
    setCtc(employee.ctc.toString());
    setIsFormVisible(true);
  };

  const handleUpdate = () => {
    if (!validateForm()) return;

    const employeeData = {
      id: editingId,
      name: name.trim(),
      email: email.trim(),
      age: parseInt(age),
      position,
      ctc: parseFloat(ctc)
    };

    // For now, we'll delete and recreate since the original API only supports CTC updates
    Axios.delete(`http://localhost:3001/delete/${editingId}`)
      .then(() => {
        return Axios.post('http://localhost:3001/create/', employeeData);
      })
      .then(() => {
        setEmployeeList(employeeList.map((val) => 
          val.id === editingId ? { ...employeeData, id: editingId } : val
        ));
        resetForm();
        setEditingId(null);
        setIsFormVisible(false);
        showNotification("Employee updated successfully!");
        getEmployees();
      })
      .catch((error) => {
        showNotification("Error updating employee: " + error.message, "error");
      });
  };

  const cancelEdit = () => {
    setEditingId(null);
    resetForm();
    setIsFormVisible(false);
  };

  // Filter and sort employees
  useEffect(() => {
    let filtered = employeeList.filter(employee =>
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.position.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    setFilteredEmployees(filtered);
  }, [employeeList, searchTerm, sortBy, sortOrder]);

  useEffect(() => {
    getEmployees();
  }, []);

  return (
    <div className="App">
      {/* Header */}
      <header className="header">
        <h1>👥 Employee Management System</h1>
        <p>Manage your team efficiently</p>
      </header>

      {/* Notification */}
      {notification.isVisible && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Main Container */}
      <div className="container">
        {/* Form Section */}
        <div className="form-section">
          <div className="form-header">
            <h2>{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
            <button 
              className="toggle-btn"
              onClick={() => setIsFormVisible(!isFormVisible)}
            >
              {isFormVisible ? '−' : '+'}
            </button>
          </div>

          {isFormVisible && (
            <form className="employee-form" onSubmit={(e) => e.preventDefault()}>
              <div className="form-row">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={errors.name ? 'error' : ''}
                    placeholder="Enter full name"
                  />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={errors.email ? 'error' : ''}
                    placeholder="Enter email address"
                  />
                  {errors.email && <span className="error-text">{errors.email}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Age *</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className={errors.age ? 'error' : ''}
                    placeholder="Enter age"
                    min="18"
                    max="100"
                  />
                  {errors.age && <span className="error-text">{errors.age}</span>}
                </div>

                <div className="form-group">
                  <label>Position *</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className={errors.position ? 'error' : ''}
                  >
                    <option value="">Select position</option>
                    {positions.map(pos => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                  {errors.position && <span className="error-text">{errors.position}</span>}
                </div>

                <div className="form-group">
                  <label>CTC (₹) *</label>
                  <input
                    type="number"
                    value={ctc}
                    onChange={(e) => setCtc(e.target.value)}
                    className={errors.ctc ? 'error' : ''}
                    placeholder="Enter CTC"
                    min="0"
                    step="1000"
                  />
                  {errors.ctc && <span className="error-text">{errors.ctc}</span>}
                </div>
              </div>

              <div className="form-actions">
                {editingId ? (
                  <>
                    <button className="btn btn-primary" onClick={handleUpdate}>
                      Update Employee
                    </button>
                    <button className="btn btn-secondary" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-primary" onClick={addEmployee}>
                      Add Employee
                    </button>
                    <button className="btn btn-secondary" onClick={resetForm}>
                      Clear Form
                    </button>
                  </>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Controls Section */}
        <div className="controls-section">
          <div className="search-sort">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>

            <div className="sort-controls">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="name">Sort by Name</option>
                <option value="age">Sort by Age</option>
                <option value="ctc">Sort by CTC</option>
                <option value="position">Sort by Position</option>
              </select>
              <button
                className="sort-btn"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            <button className="btn btn-secondary" onClick={getEmployees}>
              Refresh List
            </button>
          </div>

          <div className="stats">
            <span className="stat-item">
              📊 Total: {employeeList.length}
            </span>
            <span className="stat-item">
              💰 Avg CTC: ₹{employeeList.length > 0 
                ? Math.round(employeeList.reduce((sum, emp) => sum + emp.ctc, 0) / employeeList.length).toLocaleString()
                : '0'
              }
            </span>
          </div>
        </div>

        {/* Employee List */}
        <div className="employee-list">
          <h3>Employee Directory ({filteredEmployees.length})</h3>
          
          {filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <p>No employees found. {searchTerm ? 'Try adjusting your search.' : 'Add your first employee!'}</p>
            </div>
          ) : (
            <div className="employee-grid">
              {filteredEmployees.map((employee) => (
                <div key={employee.id} className="employee-card">
                  <div className="employee-header">
                    <h4>{employee.name}</h4>
                    <span className="position-badge">{employee.position}</span>
                  </div>
                  
                  <div className="employee-details">
                    <p><span className="label">📧</span> {employee.email}</p>
                    <p><span className="label">🎂</span> {employee.age} years</p>
                    <p><span className="label">💰</span> ₹{employee.ctc.toLocaleString()}</p>
                  </div>

                  <div className="employee-actions">
                    <button
                      className="btn btn-small btn-primary"
                      onClick={() => handleEdit(employee)}
                    >
                      ✏️ Edit
                    </button>
                    
                    <div className="ctc-update">
                      <input
                        type="number"
                        placeholder="New CTC"
                        value={newCtc}
                        onChange={(e) => setNewCtc(e.target.value)}
                        className="ctc-input"
                        min="0"
                        step="1000"
                      />
                      <button
                        className="btn btn-small btn-secondary"
                        onClick={() => updateEmployee(employee.id)}
                      >
                        💰 Update CTC
                      </button>
                    </div>
                    
                    <button
                      className="btn btn-small btn-danger"
                      onClick={() => deleteEmployee(employee.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
