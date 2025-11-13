import React from 'react';
import api from '../api/client';

class ContextSearch extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      contexts: [],
      filteredContexts: [],
      loading: true,
      error: null,
      searchQuery: ''
    };
  }

  componentDidMount() {
    this.loadContexts();
  }

  loadContexts() {
    var self = this;
    this.setState({ loading: true, error: null });

    api.getContexts()
      .then(function(data) {
        self.setState({
          contexts: data.contexts,
          filteredContexts: data.contexts,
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

  handleSearch(query) {
    var filtered = this.state.contexts.filter(function(ctx) {
      return ctx.title.indexOf(query) !== -1 ||
             ctx.content.indexOf(query) !== -1 ||
             ctx.owner_name.indexOf(query) !== -1;
    });

    this.setState({
      searchQuery: query,
      filteredContexts: filtered
    });
  }

  getVisibilityLabel(visibility) {
    if (visibility === 'public') return '全員に公開';
    if (visibility === 'department') return '部署内公開';
    if (visibility === 'private') return '非公開';
    return visibility;
  }

  render() {
    var self = this;

    if (this.state.loading) {
      return React.createElement('div', { className: 'loading' }, '読み込み中...');
    }

    return React.createElement('div', null,
      React.createElement('div', {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }
      },
        React.createElement('h2', null, 'コンテキスト検索'),
        React.createElement('button', {
          className: 'btn btn-primary',
          onClick: function() { self.props.onNew(); }
        }, '新規作成')
      ),

      this.state.error && React.createElement('div', { className: 'alert alert-error' },
        this.state.error
      ),

      React.createElement('div', { className: 'form-group' },
        React.createElement('input', {
          type: 'text',
          className: 'form-input',
          placeholder: 'タイトル、コンテンツ、作成者で検索...',
          value: this.state.searchQuery,
          onChange: function(e) { self.handleSearch(e.target.value); }
        })
      ),

      React.createElement('div', null,
        this.state.filteredContexts.length === 0 &&
        React.createElement('div', { className: 'alert alert-info' },
          'コンテキストが見つかりません'
        ),

        this.state.filteredContexts.map(function(ctx) {
          return React.createElement('div', {
            key: ctx.id,
            className: 'card',
            style: { cursor: 'pointer' },
            onClick: function() { self.props.onSelect(ctx.id); }
          },
            React.createElement('div', {
              style: {
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '10px'
              }
            },
              React.createElement('h3', { style: { fontSize: '16px', fontWeight: '600' } },
                ctx.title
              ),
              React.createElement('span', {
                style: {
                  fontSize: '12px',
                  padding: '4px 8px',
                  backgroundColor: '#e9ecef',
                  borderRadius: '4px'
                }
              }, self.getVisibilityLabel(ctx.visibility))
            ),
            React.createElement('p', {
              style: {
                color: '#6c757d',
                fontSize: '14px',
                marginBottom: '10px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }
            }, ctx.content),
            React.createElement('div', {
              style: { fontSize: '12px', color: '#6c757d' }
            }, '作成者: ' + ctx.owner_name + ' (' + ctx.owner_department + ')')
          );
        })
      )
    );
  }
}

export default ContextSearch;
