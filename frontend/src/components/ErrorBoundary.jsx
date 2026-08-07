import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Uncaught React error caught by ErrorBoundary:', error, errorInfo);
  }

  handleReset = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {}
    window.location.href = '/login';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          background: '#f8fafc',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          textAlign: 'center',
          color: '#0f172a'
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏭</div>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 8px' }}>ManufConnect Workspace</h2>
          <p style={{ fontSize: 14, color: '#64748b', maxWidth: 460, margin: '0 0 12px', lineHeight: 1.5 }}>
            A temporary session issue occurred.
          </p>
          {this.state.error && (
            <pre style={{
              background: '#fee2e2', color: '#b91c1c', padding: 12, borderRadius: 8,
              fontSize: 12, textAlign: 'left', maxWidth: 600, overflowX: 'auto',
              marginBottom: 16, border: '1px solid #fca5a5'
            }}>
              {this.state.error.toString()}
              {'\n'}
              {this.state.error.stack}
            </pre>
          )}
          <button
            onClick={this.handleReset}
            style={{
              padding: '10px 24px',
              borderRadius: 8,
              background: '#1a56db',
              color: '#ffffff',
              border: 'none',
              fontWeight: 800,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(26, 86, 219, 0.25)'
            }}
          >
            🔄 Reset & Reload Workspace
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
