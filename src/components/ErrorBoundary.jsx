import React, { Component } from "react";
import { AlertOctagon, RefreshCw, Home, Copy, Check } from "lucide-react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      copied: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    // Log to external reporting service if configured
    console.error("PatchBro Admin Uncaught Exception:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleCopyError = () => {
    const errorDetails = `${this.state.error?.toString()}\n\nComponent Stack:\n${
      this.state.errorInfo?.componentStack || ""
    }`;
    navigator.clipboard.writeText(errorDetails).then(() => {
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return typeof this.props.fallback === "function"
          ? this.props.fallback({
              error: this.state.error,
              reset: this.handleReset,
            })
          : this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 selection:bg-brand-500 selection:text-slate-950">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800/90 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Operational Console Exception
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  An unexpected error occurred while rendering this administrative interface.
                  The application state has been isolated to prevent corruption.
                </p>
              </div>
            </div>

            {/* Error Message Box */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-rose-300 break-words max-h-36 overflow-y-auto">
              {this.state.error?.message || this.state.error?.toString() || "Unknown rendering exception"}
            </div>

            {/* Collapsible Stack Trace */}
            {this.state.errorInfo?.componentStack && (
              <details className="text-[11px] text-slate-400 group">
                <summary className="cursor-pointer text-slate-400 hover:text-slate-200 font-semibold py-1">
                  View Component Stack Trace
                </summary>
                <div className="mt-2 p-3 rounded-lg bg-slate-950/70 border border-slate-850 font-mono text-[10px] text-slate-400 max-h-40 overflow-y-auto whitespace-pre-wrap">
                  {this.state.errorInfo.componentStack}
                </div>
              </details>
            )}

            {/* Action Bar */}
            <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={this.handleReload}
                  className="px-3 py-2 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-brand-500/20"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reload Console
                </button>
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-750 transition-colors"
                >
                  Try Recovering
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={this.handleCopyError}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800 transition-colors text-xs flex items-center gap-1.5"
                  title="Copy error details"
                >
                  {this.state.copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[11px] text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="text-[11px]">Copy Diagnostics</span>
                    </>
                  )}
                </button>
                <a
                  href="/"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800 transition-colors text-xs flex items-center gap-1"
                  title="Dashboard"
                >
                  <Home className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
