import React from 'react';
import api from '../api/client';

class ContextEditor extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: '',
      content: '',
      memo: '',
      visibility: 'private',
      targetDepartments: '',
      loading: false,
      error: null,
      success: null,
      isNewContext: !props.contextId,
      departments: [],
      hasDraft: false
    };
  }

  componentDidMount() {
    this.loadDepartments();
    if (this.props.contextId) {
      this.loadContext();
      this.checkDraft();
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.contextId !== this.props.contextId) {
      if (this.props.contextId) {
        this.loadContext();
        this.checkDraft();
      } else {
        this.resetForm();
      }
    }
  }

  resetForm() {
    this.setState({
      title: '',
      content: '',
      memo: '',
      visibility: 'private',
      targetDepartments: '',
      isNewContext: true,
      hasDraft: false
    });
  }

  loadDepartments() {
    var self = this;
    api.getDepartments()
      .then(function(data) {
        self.setState({ departments: data.departments });
      })
      .catch(function(error) {
        console.error('Failed to load departments:', error);
      });
  }

  loadContext() {
    var self = this;
    this.setState({ loading: true, error: null });

    api.getContext(this.props.contextId)
      .then(function(data) {
        var ctx = data.context;
        self.setState({
          title: ctx.title,
          content: ctx.content,
          memo: ctx.memo || '',
          visibility: ctx.visibility,
          targetDepartments: ctx.target_departments || '',
          loading: false,
          isNewContext: false
        });
      })
      .catch(function(error) {
        self.setState({
          loading: false,
          error: error.message
        });
      });
  }

  checkDraft() {
    var self = this;
    api.getDraft(this.props.contextId)
      .then(function() {
        self.setState({ hasDraft: true });
      })
      .catch(function() {
        self.setState({ hasDraft: false });
      });
  }

  loadDraft() {
    var self = this;
    this.setState({ loading: true });

    api.getDraft(this.props.contextId)
      .then(function(data) {
        var draft = data.draft;
        self.setState({
          title: draft.title,
          content: draft.content,
          memo: draft.memo || '',
          loading: false
        });
      })
      .catch(function(error) {
        self.setState({
          loading: false,
          error: error.message
        });
      });
  }

  handleSave() {
    var self = this;
    this.setState({ loading: true, error: null, success: null });

    var data = {
      title: this.state.title,
      content: this.state.content,
      memo: this.state.memo,
      visibility: this.state.visibility,
      targetDepartments: this.state.targetDepartments
    };

    var promise = this.state.isNewContext ?
      api.createContext(data) :
      api.updateContext(this.props.contextId, data);

    promise
      .then(function() {
        self.setState({
          loading: false,
          success: '保存しました',
          hasDraft: false
        });
      })
      .catch(function(error) {
        self.setState({
          loading: false,
          error: error.message
        });
      });
  }

  handleSaveDraft() {
    var self = this;

    if (this.state.isNewContext) {
      this.setState({ error: '下書き保存は既存のコンテキストのみ可能です' });
      return;
    }

    this.setState({ loading: true, error: null, success: null });

    api.saveDraft(this.props.contextId, {
      title: this.state.title,
      content: this.state.content,
      memo: this.state.memo
    })
      .then(function() {
        self.setState({
          loading: false,
          success: '下書きを保存しました',
          hasDraft: true
        });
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
      React.createElement('h2', null, this.state.isNewContext ? '新規コンテキスト' : 'コンテキスト編集'),

      this.state.error && React.createElement('div', { className: 'alert alert-error' },
        this.state.error
      ),

      this.state.success && React.createElement('div', { className: 'alert alert-success' },
        this.state.success
      ),

      this.state.hasDraft && React.createElement('div', { className: 'alert alert-info' },
        React.createElement('span', null, '下書きがあります。'),
        React.createElement('button', {
          className: 'btn btn-secondary',
          style: { marginLeft: '10px' },
          onClick: function() { self.loadDraft(); }
        }, '下書きを読み込む')
      ),

      React.createElement('div', { className: 'card' },
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, 'タイトル'),
          React.createElement('input', {
            type: 'text',
            className: 'form-input',
            value: this.state.title,
            onChange: function(e) { self.setState({ title: e.target.value }); },
            placeholder: 'コンテキストのタイトル'
          })
        ),

        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, '参考資料・ドキュメント'),
          React.createElement('textarea', {
            className: 'form-textarea',
            value: this.state.content,
            onChange: function(e) { self.setState({ content: e.target.value }); },
            placeholder: 'AIへの回答に使用される参考資料を入力してください',
            style: { minHeight: '200px' }
          })
        ),

        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, 'メモ（コンテキストに影響しません）'),
          React.createElement('textarea', {
            className: 'form-textarea',
            value: this.state.memo,
            onChange: function(e) { self.setState({ memo: e.target.value }); },
            placeholder: '自分用のメモを記録できます'
          })
        ),

        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, '公開設定'),
          React.createElement('select', {
            className: 'form-select',
            value: this.state.visibility,
            onChange: function(e) { self.setState({ visibility: e.target.value }); }
          },
            React.createElement('option', { value: 'private' }, '非公開（自分のみ）'),
            React.createElement('option', { value: 'department' }, '部署内公開'),
            React.createElement('option', { value: 'public' }, '全員に公開')
          )
        ),

        this.state.visibility === 'department' && React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, '公開先部署'),
          React.createElement('input', {
            type: 'text',
            className: 'form-input',
            value: this.state.targetDepartments,
            onChange: function(e) { self.setState({ targetDepartments: e.target.value }); },
            placeholder: this.props.user.department
          }),
          React.createElement('small', { style: { color: '#6c757d' } },
            '未入力の場合、自分の部署 (' + this.props.user.department + ') に設定されます'
          )
        ),

        React.createElement('div', {
          style: {
            display: 'flex',
            gap: '10px',
            marginTop: '20px'
          }
        },
          React.createElement('button', {
            className: 'btn btn-primary',
            onClick: function() { self.handleSave(); },
            disabled: this.state.loading || !this.state.title || !this.state.content
          }, this.state.loading ? '保存中...' : '保存'),

          !this.state.isNewContext && React.createElement('button', {
            className: 'btn btn-secondary',
            onClick: function() { self.handleSaveDraft(); },
            disabled: this.state.loading
          }, '下書き保存')
        )
      )
    );
  }
}

export default ContextEditor;
