import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { Button } from "../ui/button";
import { AlertTriangle, RefreshCcw } from "lucide-react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] h-full p-8 text-center bg-background rounded-lg border border-destructive/20 mx-4 my-8">
          <div className="bg-destructive/10 p-4 rounded-full mb-4">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-6 max-w-md">
            The application encountered an unexpected error. Our team has been notified.
          </p>
          {this.state.error && (
            <div className="bg-muted p-4 rounded-md text-left w-full max-w-2xl overflow-auto mb-6 text-xs font-mono">
              <span className="text-destructive font-bold">{this.state.error.name}: </span>
              {this.state.error.message}
            </div>
          )}
          <Button onClick={this.handleReset} className="font-semibold">
            <RefreshCcw className="mr-2 h-4 w-4" /> Reload Application
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
