import React from 'react';
import api from '../api/client';

class Login extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      staffId: '',
      passcode: '',
      needsPasscodeSetup: false,
      passcodeConfirm: '',
      error: null,
      loading: false,
      userInfo: null
    };
  }

  handleStaffIdSubmit(e) {
    e.preventDefault();
    var self = this;
    this.setState({ loading: true, error: null });

    api.checkUser(this.state.staffId)
      .then(function(data) {
        self.setState({
          loading: false,
          needsPasscodeSetup: data.needsPasscodeSetup,
          userInfo: data.user
        });
      })
      .catch(function(error) {
        self.setState({
          loading: false,
          error: error.message
        });
      });
  }

  handlePasscodeSetup(e) {
    e.preventDefault();
    var self = this;

    if (this.state.passcode !== this.state.passcodeConfirm) {
      this.setState({ error: 'パスコードが一致しません' });
      return;
    }

    if (!/^\d{4}$/.test(this.state.passcode)) {
      this.setState({ error: 'パスコードは4桁の数字で入力してください' });
      return;
    }

    this.setState({ loading: true, error: null });

    api.setupPasscode(this.state.staffId, this.state.passcode)
      .then(function() {
        self.setState({
          loading: false,
          needsPasscodeSetup: false,
          passcode: '',
          passcodeConfirm: ''
        });
      })
      .catch(function(error) {
        self.setState({
          loading: false,
          error: error.message
        });
      });
  }

  handleLogin(e) {
    e.preventDefault();
    var self = this;
    this.setState({ loading: true, error: null });

    api.login(this.state.staffId, this.state.passcode)
      .then(function(data) {
        self.setState({ loading: false });
        self.props.onLogin(data.user);
      })
      .catch(function(error) {
        self.setState({
          loading: false,
          error: error.message
        });
      });
  }

  render() {
    var self = this;

    return React.createElement('div', { className: 'container' },
      React.createElement('div', {
        style: {
          maxWidth: '400px',
          margin: '100px auto',
          padding: '20px'
        }
      },
        React.createElement('h1', {
          style: { textAlign: 'center', marginBottom: '30px' }
        }, 'チャットボット構築プラットフォーム'),

        this.state.error && React.createElement('div', { className: 'alert alert-error' },
          this.state.error
        ),

        !this.state.userInfo && React.createElement('form', {
          onSubmit: function(e) { self.handleStaffIdSubmit(e); }
        },
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { className: 'form-label' }, '職員ID'),
            React.createElement('input', {
              type: 'text',
              className: 'form-input',
              value: this.state.staffId,
              onChange: function(e) { self.setState({ staffId: e.target.value }); },
              placeholder: '職員IDを入力',
              disabled: this.state.loading
            })
          ),
          React.createElement('button', {
            type: 'submit',
            className: 'btn btn-primary',
            style: { width: '100%' },
            disabled: this.state.loading
          }, this.state.loading ? '確認中...' : '次へ')
        ),

        this.state.userInfo && this.state.needsPasscodeSetup && React.createElement('div', null,
          React.createElement('div', { className: 'alert alert-info' },
            React.createElement('p', null, this.state.userInfo.name + ' さん'),
            React.createElement('p', null, '初回ログインです。4桁のパスコードを設定してください。')
          ),
          React.createElement('form', {
            onSubmit: function(e) { self.handlePasscodeSetup(e); }
          },
            React.createElement('div', { className: 'form-group' },
              React.createElement('label', { className: 'form-label' }, 'パスコード（4桁の数字）'),
              React.createElement('input', {
                type: 'password',
                className: 'form-input',
                value: this.state.passcode,
                onChange: function(e) { self.setState({ passcode: e.target.value }); },
                placeholder: '4桁の数字',
                maxLength: 4,
                disabled: this.state.loading
              })
            ),
            React.createElement('div', { className: 'form-group' },
              React.createElement('label', { className: 'form-label' }, 'パスコード（確認）'),
              React.createElement('input', {
                type: 'password',
                className: 'form-input',
                value: this.state.passcodeConfirm,
                onChange: function(e) { self.setState({ passcodeConfirm: e.target.value }); },
                placeholder: '4桁の数字（確認）',
                maxLength: 4,
                disabled: this.state.loading
              })
            ),
            React.createElement('button', {
              type: 'submit',
              className: 'btn btn-primary',
              style: { width: '100%' },
              disabled: this.state.loading
            }, this.state.loading ? '設定中...' : 'パスコードを設定')
          )
        ),

        this.state.userInfo && !this.state.needsPasscodeSetup && React.createElement('div', null,
          React.createElement('div', { className: 'alert alert-info' },
            React.createElement('p', null, this.state.userInfo.name + ' さん'),
            React.createElement('p', null, 'パスコードを入力してログインしてください。')
          ),
          React.createElement('form', {
            onSubmit: function(e) { self.handleLogin(e); }
          },
            React.createElement('div', { className: 'form-group' },
              React.createElement('label', { className: 'form-label' }, 'パスコード'),
              React.createElement('input', {
                type: 'password',
                className: 'form-input',
                value: this.state.passcode,
                onChange: function(e) { self.setState({ passcode: e.target.value }); },
                placeholder: '4桁の数字',
                maxLength: 4,
                autoFocus: true,
                disabled: this.state.loading
              })
            ),
            React.createElement('button', {
              type: 'submit',
              className: 'btn btn-primary',
              style: { width: '100%' },
              disabled: this.state.loading
            }, this.state.loading ? 'ログイン中...' : 'ログイン')
          )
        )
      )
    );
  }
}

export default Login;
