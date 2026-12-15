import { Component } from 'react';
import type { ReactNode } from 'react';

// A visitor may still have an older app open after a deployment replaces its chunks.
export class ViewBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <section className="status-panel" role="alert">
      <h1>This view couldn’t open</h1>
      <p>Reload to try again, or choose another section above.</p>
      <button className="button" onClick={() => window.location.reload()}>Reload view</button>
    </section>;
  }
}
