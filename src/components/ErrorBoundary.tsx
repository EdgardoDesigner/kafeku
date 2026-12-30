import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F8F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E2DA] rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-[#141A17] mb-2">
              Terjadi Kendala Sementara
            </h1>
            <p className="text-sm text-[#545E58] mb-6 leading-relaxed">
              Aplikasi mengalami gangguan tak terduga. Silakan muat ulang halaman untuk melanjutkan pesananmu.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
