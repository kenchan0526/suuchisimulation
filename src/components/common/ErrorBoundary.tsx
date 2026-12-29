import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  /** 値が変わったときにエラー状態を自動リセットするキー（章ID等） */
  resetKey?: string;
  /** 「再試行」クリック時の追加処理（任意） */
  onRetry?: () => void;
  /** 章エリアなどページ内埋め込み向けのコンパクト表示 */
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * 予期せぬ描画エラーや遅延チャンク読込失敗時に白画面化を防ぐ React Error Boundary
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || '画面の描画中にエラーが発生しました。',
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: '' });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
    if (this.props.onRetry) {
      this.props.onRetry();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      const containerClass = this.props.compact
        ? 'py-10 px-4 flex items-center justify-center'
        : 'min-h-screen bg-slate-50 flex items-center justify-center p-6';

      return (
        <div className={containerClass}>
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-md p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-navy-900">
              表示エラーが発生しました
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {this.state.message}
              {this.props.compact &&
                '（オフライン未キャッシュの章はオンライン接続後に再試行してください）'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {this.props.onRetry ? '再試行' : 'ページを再読み込み'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
