import { Component, createRef, type ReactNode } from "react";
import { withTranslation, type WithTranslation } from "react-i18next";
import { Icon } from "@/components/common/Icon";
import { isChunkLoadError } from "@/utils/chunkLoadError";

interface ErrorBoundaryOwnProps {
  children: ReactNode;
  name?: string;
}

type ErrorBoundaryProps = ErrorBoundaryOwnProps & WithTranslation;

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundaryBase extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private headingRef = createRef<HTMLHeadingElement>();

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  componentDidUpdate(_prevProps: ErrorBoundaryProps, prevState: ErrorBoundaryState) {
    if (this.state.hasError && !prevState.hasError) {
      // Focus this boundary's error heading for keyboard/screen reader users
      this.headingRef.current?.focus();
    }
  }

  handleReset = () => {
    // React.lazy and the browser both remember a failed chunk: only a reload retries it.
    if (isChunkLoadError(this.state.error)) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, error: null });
  };

  render() {
    const { t, name } = this.props;

    if (this.state.hasError) {
      const isChunkError = isChunkLoadError(this.state.error);
      return (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-6 rounded border border-danger bg-surface p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface">
            <Icon name="warning" className="text-2xl text-danger" />
          </div>
          <div className="space-y-2">
            <h2
              ref={this.headingRef}
              tabIndex={-1}
              className="text-lg font-semibold text-text"
              title={this.state.error?.message}
            >
              {name ? t("error.title", { name }) : t("error.titleDefault")}
            </h2>
            <p className="max-w-sm text-sm text-text-muted">
              {t(isChunkError ? "error.notDownloaded" : "error.message")}
            </p>
            {this.state.error && !isChunkError && (
              <p className="mt-2 max-w-sm truncate font-mono text-xs text-danger">
                {this.state.error.message}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded border border-line bg-surface px-4 py-2 text-sm text-text transition hover:bg-line"
            >
              <Icon name="retry" className="mr-2" />
              {t("error.retry")}
            </button>
            <a
              href="/"
              className="rounded border border-line bg-surface px-4 py-2 text-sm text-text transition hover:bg-line"
            >
              <Icon name="home" className="mr-2" />
              {t("error.backToHome")}
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export const ErrorBoundary = withTranslation()(ErrorBoundaryBase);
