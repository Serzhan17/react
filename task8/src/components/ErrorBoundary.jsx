import { Component } from "react";

// Without an error boundary any render error (or a failed lazy page chunk) unmounts the whole app
// and leaves a white screen. This shows the error and a way out instead.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("UI error:", error, info && info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const message = String((this.state.error && this.state.error.message) || this.state.error);
    return (
      <section className="panel center" role="alert" style={{ margin: "16px auto", maxWidth: 560 }}>
        <h1>Something went wrong</h1>
        <p className="muted">
          The page could not be displayed. This can happen right after an app update, or when a page file
          is not available offline yet.
        </p>
        <p className="error mono">{message}</p>
        <div className="actions center-actions">
          <button className="primary" onClick={() => window.location.reload()}>Reload page</button>
          <a className="btn" href="/">Go to Home</a>
        </div>
      </section>
    );
  }
}
