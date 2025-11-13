import React from 'react';
import api from '../api/client';

class ExperimentPanel extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      contexts: [],
      selectedContextId: '',
      message: '',
      response: null,
      loading: false,
      error: null,
      experiments: []
    };
  }

  componentDidMount() {
    this.loadContexts();
    this.loadExperiments();
  }

  loadContexts() {
    var self = this;
    api.getContexts()
      .then(function(data) {
        self.setState({ contexts: data.contexts });
      })
      .catch(function(error) {
        console.error('Failed to load contexts:', error);
      });
  }

  loadExperiments() {
    var self = this;
    api.getExperiments(10, 0)
      .then(function(data) {
        self.setState({ experiments: data.experiments });
      })
      .catch(function(error) {
        console.error('Failed to load experiments:', error);
      });
  }

  handleSend() {
    var self = this;
    this.setState({ loading: true, error: null, response: null });

    var contextId = this.state.selectedContextId || null;

    api.chat(this.state.message, contextId)
      .then(function(data) {
        self.setState({
          loading: false,
          response: data.response,
          message: ''
        });
        self.loadExperiments();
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

    return React.createElement('div', null,
      React.createElement('h2', null, '実験パネル'),
      React.createElement('p', { style: { color: '#6c757d', marginBottom: '20px' } },
        'コンテキストを選択してAIの応答を実験できます'
      ),

      React.createElement('div', { className: 'card' },
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, 'コンテキスト選択（任意）'),
          React.createElement('select', {
            className: 'form-select',
            value: this.state.selectedContextId,
            onChange: function(e) { self.setState({ selectedContextId: e.target.value }); }
          },
            React.createElement('option', { value: '' }, 'コンテキストなし'),
            this.state.contexts.map(function(ctx) {
              return React.createElement('option', { key: ctx.id, value: ctx.id },
                ctx.title + ' (' + ctx.owner_name + ')'
              );
            })
          )
        ),

        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, 'メッセージ'),
          React.createElement('textarea', {
            className: 'form-textarea',
            value: this.state.message,
            onChange: function(e) { self.setState({ message: e.target.value }); },
            placeholder: 'AIへの質問を入力してください',
            style: { minHeight: '100px' }
          })
        ),

        React.createElement('button', {
          className: 'btn btn-primary',
          onClick: function() { self.handleSend(); },
          disabled: this.state.loading || !this.state.message
        }, this.state.loading ? '送信中...' : '送信')
      ),

      this.state.error && React.createElement('div', { className: 'alert alert-error' },
        this.state.error
      ),

      this.state.response && React.createElement('div', { className: 'card' },
        React.createElement('h3', { className: 'card-title' }, 'AI応答'),
        React.createElement('p', { style: { whiteSpace: 'pre-wrap' } },
          this.state.response
        )
      ),

      React.createElement('div', { style: { marginTop: '30px' } },
        React.createElement('h3', null, '最近の実験履歴'),
        this.state.experiments.length === 0 &&
        React.createElement('div', { className: 'alert alert-info' },
          '実験履歴がありません'
        ),

        this.state.experiments.map(function(exp) {
          return React.createElement('div', {
            key: exp.id,
            className: 'card'
          },
            exp.context_title && React.createElement('div', {
              style: {
                fontSize: '12px',
                color: '#6c757d',
                marginBottom: '5px'
              }
            }, 'コンテキスト: ' + exp.context_title),
            React.createElement('div', {
              style: { fontWeight: '600', marginBottom: '5px' }
            }, '質問: ' + exp.user_input),
            React.createElement('div', {
              style: {
                color: '#6c757d',
                fontSize: '14px',
                whiteSpace: 'pre-wrap'
              }
            }, '回答: ' + (exp.ai_response || '(応答なし)'))
          );
        })
      )
    );
  }
}

export default ExperimentPanel;
