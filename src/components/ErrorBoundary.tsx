import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode | ((props: { error: Error; resetErrorBoundary: () => void }) => ReactNode);
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
  };

  private toggleDetails = () => {
    this.setState((prevState) => ({ showDetails: !prevState.showDetails }));
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        if (typeof this.props.fallback === "function") {
          return this.props.fallback({
            error: this.state.error!,
            resetErrorBoundary: this.handleReset,
          });
        }
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-screen w-full items-center justify-center p-6 bg-background text-foreground transition-colors duration-150">
          <div className="w-full max-w-xl rounded-xl border border-border bg-card p-8 shadow-lg md:p-10 animate-in fade-in zoom-in duration-300">
            <div className="flex flex-col items-center text-center">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive animate-pulse">
                <AlertTriangle className="h-7 w-7" />
              </div>

              <h1 className="text-2xl font-bold tracking-tight mb-2">
                Something went wrong
              </h1>
              
              <p className="text-sm text-muted-foreground max-w-md mb-6 leading-relaxed">
                An unexpected error occurred. You can try refreshing the page or contact support if the issue persists.
              </p>

              {this.state.error && (
                <div className="w-full text-left mb-6 rounded-lg bg-muted/50 border border-muted p-4 font-mono text-xs overflow-hidden">
                  <div className="flex items-center justify-between text-muted-foreground font-semibold mb-2">
                    <span className="truncate max-w-[80%] text-destructive font-bold">
                      {this.state.error.name}: {this.state.error.message}
                    </span>
                    <button
                      type="button"
                      onClick={this.toggleDetails}
                      className="flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer select-none"
                    >
                      {this.state.showDetails ? (
                        <>
                          Hide Details <ChevronDown className="h-3 w-3" />
                        </>
                      ) : (
                        <>
                          Show Details <ChevronRight className="h-3 w-3" />
                        </>
                      )}
                    </button>
                  </div>
                  {this.state.showDetails && (
                    <pre className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap rounded bg-muted/80 p-3 text-muted-foreground border border-border/50 scrollbar-thin">
                      {this.state.error.stack || "No stack trace available"}
                      {this.state.errorInfo && `\nComponent Stack:\n${this.state.errorInfo.componentStack}`}
                    </pre>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <Button
                  onClick={this.handleReset}
                  variant="default"
                  size="lg"
                  className="w-full sm:w-auto cursor-pointer"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Try again
                </Button>
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto cursor-pointer"
                >
                  Reload Page
                </Button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
