import React from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import api from './api/client';

class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isAuthenticated: false,
      user: null,
      loading: true
    };
  }

  componentDidMount() {
    this.checkAuth();
  }

  checkAuth() {
    var self = this;
    api.getCurrentUser()
      .then(function(data) {
        self.setState({
          isAuthenticated: true,
          user: data.user,
          loading: false
        });
      })
      .catch(function() {
        self.setState({
          isAuthenticated: false,
          user: null,
          loading: false
        });
      });
  }

  handleLogin(user) {
    this.setState({
      isAuthenticated: true,
      user: user
    });
  }

  handleLogout() {
    var self = this;
    api.logout()
      .then(function() {
        self.setState({
          isAuthenticated: false,
          user: null
        });
      })
      .catch(function(error) {
        console.error('Logout error:', error);
      });
  }

  render() {
    var self = this;

    if (this.state.loading) {
      return React.createElement('div', { className: 'loading' }, 'Loading...');
    }

    if (!this.state.isAuthenticated) {
      return React.createElement(Login, {
        onLogin: function(user) { self.handleLogin(user); }
      });
    }

    return React.createElement(Dashboard, {
      user: this.state.user,
      onLogout: function() { self.handleLogout(); }
    });
  }
}

export default App;
