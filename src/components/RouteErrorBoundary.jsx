import React, { Component } from "react";
import { AlertOctagon, RefreshCw, Home, Copy, Check, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      copied: false,
      showStack: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error(`Route error in ${this.props.routeName || "module"}:`, error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  handleCopy = () => {
    const text = `Route Error [${this.props.routeName || "Unknown"}]: ${this.state.error?.message}\n\nStack:\n${
      this.state.errorInfo?.componentStack || this.state.error?.stack || ""
    }`;
    navigator.clipboard.writeText(text);
    this.setState({ copied: true });
    setTimeout(() => this.setState({ copied: false }), 2000);
  };

  render() {
    if (this.state.hasError) {
      const moduleName = this.props.routeName || "Operational Module";

      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center select-none animate-in fade-in-50 duration-200">
          <div className="max-w-lg w-full glass-card p-6 sm:p-8 border-rose-900/60 bg-rose-950/20 text-left space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block font-mono">
                  Module Execution Fault
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight mt-0.5">
                  Failed to load {moduleName}
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {this.state.error?.message || "An unexpected error interrupted this administrative process."}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800">
              <Button
                variant="primary"
                size="sm"
                onClick={this.handleRetry}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Retry {moduleName}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => (window.location.href = "/")}
                leftIcon={<Home className="w-3.5 h-3.5" />}
              >
                Dashboard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={this.handleCopy}
                leftIcon={this.state.copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              >
                {this.state.copied ? "Copied" : "Copy Diagnostics"}
              </Button>
            </div>

            {/* Stack trace toggle */}
            <div className="pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => this.setState({ showStack: !this.state.showStack })}
                className="text-[11px] text-slate-400 hover:text-slate-300 flex items-center gap-1 font-mono"
              >
                {this.state.showStack ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                <span>Technical Trace Details</span>
              </button>

              {this.state.showStack && (
                <pre className="mt-2 p-3 bg-slate-950 border border-slate-800 rounded-lg text-rose-300 text-[10px] font-mono overflow-x-auto max-h-40 leading-relaxed">
                  {this.state.error?.stack || this.state.errorInfo?.componentStack}
                </pre>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default RouteErrorBoundary;
