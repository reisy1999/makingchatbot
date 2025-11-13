import React from 'react';
import ContextSearch from './ContextSearch';
import ContextEditor from './ContextEditor';
import ExperimentPanel from './ExperimentPanel';

class Dashboard extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab: 'search',
      selectedContextId: null
    };
  }

  handleTabChange(tab) {
    this.setState({ activeTab: tab });
  }

  handleSelectContext(contextId) {
    this.setState({
      selectedContextId: contextId,
      activeTab: 'editor'
    });
  }

  handleNewContext() {
    this.setState({
      selectedContextId: null,
      activeTab: 'editor'
    });
  }

  render() {
    var self = this;

    return React.createElement('div', null,
      React.createElement('div', { className: 'header' },
        React.createElement('div', { className: 'container' },
          React.createElement('div', {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }
          },
            React.createElement('div', null,
              React.createElement('div', { className: 'header-title' },
                'チャットボット構築プラットフォーム'
              ),
              React.createElement('div', { className: 'header-subtitle' },
                this.props.user.name + ' さん (' + this.props.user.department + ')'
              )
            ),
            React.createElement('button', {
              className: 'btn btn-secondary',
              onClick: function() { self.props.onLogout(); }
            }, 'ログアウト')
          )
        )
      ),

      React.createElement('div', { className: 'container' },
        React.createElement('div', { className: 'nav' },
          React.createElement('div', {
            className: 'nav-item' + (this.state.activeTab === 'search' ? ' active' : ''),
            onClick: function() { self.handleTabChange('search'); }
          }, 'コンテキスト検索'),
          React.createElement('div', {
            className: 'nav-item' + (this.state.activeTab === 'editor' ? ' active' : ''),
            onClick: function() { self.handleTabChange('editor'); }
          }, 'コンテキスト編集'),
          React.createElement('div', {
            className: 'nav-item' + (this.state.activeTab === 'experiment' ? ' active' : ''),
            onClick: function() { self.handleTabChange('experiment'); }
          }, '実験パネル')
        ),

        this.state.activeTab === 'search' && React.createElement(ContextSearch, {
          onSelect: function(id) { self.handleSelectContext(id); },
          onNew: function() { self.handleNewContext(); }
        }),

        this.state.activeTab === 'editor' && React.createElement(ContextEditor, {
          contextId: this.state.selectedContextId,
          user: this.props.user
        }),

        this.state.activeTab === 'experiment' && React.createElement(ExperimentPanel, {
          user: this.props.user
        })
      )
    );
  }
}

export default Dashboard;
