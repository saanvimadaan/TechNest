import { Component } from 'react';

/** Catches render errors in a subtree so one broken widget can't blank the whole app. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    if (this.props.onError) this.props.onError(error, info);
    else console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="empty-state" role="alert" style={{ margin: '80px auto', maxWidth: 520 }}>
        <h4>Something broke on this page</h4>
        <p>{this.state.error.message || 'An unexpected error occurred.'}</p>
        <button type="button" className="btn btn-primary" onClick={this.reset}>Try again</button>
      </div>
    );
  }
}
