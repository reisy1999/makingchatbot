// API client - Chrome 88 compatible

const API_BASE = '/api';

function handleResponse(response) {
  if (!response.ok) {
    return response.json().then(function(data) {
      throw new Error(data.error || 'エラーが発生しました');
    });
  }
  return response.json();
}

var api = {
  // Auth
  checkUser: function(staffId) {
    return fetch(API_BASE + '/auth/check-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ staffId: staffId })
    }).then(handleResponse);
  },

  setupPasscode: function(staffId, passcode) {
    return fetch(API_BASE + '/auth/setup-passcode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ staffId: staffId, passcode: passcode })
    }).then(handleResponse);
  },

  login: function(staffId, passcode) {
    return fetch(API_BASE + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ staffId: staffId, passcode: passcode })
    }).then(handleResponse);
  },

  logout: function() {
    return fetch(API_BASE + '/auth/logout', {
      method: 'POST',
      credentials: 'include'
    }).then(handleResponse);
  },

  getCurrentUser: function() {
    return fetch(API_BASE + '/auth/me', {
      credentials: 'include'
    }).then(handleResponse);
  },

  // Contexts
  getContexts: function() {
    return fetch(API_BASE + '/contexts', {
      credentials: 'include'
    }).then(handleResponse);
  },

  getContext: function(id) {
    return fetch(API_BASE + '/contexts/' + id, {
      credentials: 'include'
    }).then(handleResponse);
  },

  createContext: function(data) {
    return fetch(API_BASE + '/contexts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    }).then(handleResponse);
  },

  updateContext: function(id, data) {
    return fetch(API_BASE + '/contexts/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    }).then(handleResponse);
  },

  deleteContext: function(id) {
    return fetch(API_BASE + '/contexts/' + id, {
      method: 'DELETE',
      credentials: 'include'
    }).then(handleResponse);
  },

  saveDraft: function(id, data) {
    return fetch(API_BASE + '/contexts/' + id + '/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    }).then(handleResponse);
  },

  getDraft: function(id) {
    return fetch(API_BASE + '/contexts/' + id + '/draft', {
      credentials: 'include'
    }).then(handleResponse);
  },

  // Ollama
  chat: function(message, contextId) {
    return fetch(API_BASE + '/ollama/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ message: message, contextId: contextId })
    }).then(handleResponse);
  },

  getExperiments: function(limit, offset) {
    var params = '?limit=' + (limit || 50) + '&offset=' + (offset || 0);
    return fetch(API_BASE + '/ollama/experiments' + params, {
      credentials: 'include'
    }).then(handleResponse);
  },

  // Users
  getDepartments: function() {
    return fetch(API_BASE + '/users/departments', {
      credentials: 'include'
    }).then(handleResponse);
  },

  importUsers: function(file) {
    var formData = new FormData();
    formData.append('csvFile', file);

    return fetch(API_BASE + '/users/import', {
      method: 'POST',
      credentials: 'include',
      body: formData
    }).then(handleResponse);
  }
};

export default api;
