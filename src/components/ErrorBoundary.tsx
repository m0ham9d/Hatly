import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { clearPersistedState } from '../services/storage';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('Hatly UI Error:', error, info);
    }
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  private handleResetAndReload = () => {
    clearPersistedState();
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        dir="rtl"
        className="min-h-screen w-full bg-[#FAFAFA] flex items-center justify-center p-6"
      >
        <div className="w-full max-w-[360px] bg-white rounded-[28px] p-7 text-center border border-gray-100 shadow-[0_12px_40px_-16px_rgba(26,26,46,0.18)]">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-[#E63946] flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8" strokeWidth={2.2} />
          </div>
          <h1 className="text-[20px] font-extrabold text-[#1A1A2E]">
            حصل خطأ غير متوقع
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#6B7280]">
            معلش! واجه التطبيق مشكلة لحظية. تقدر تعيد تحميل الصفحة أو تمسح البيانات المؤقتة
            وتبدأ من جديد.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full h-12 rounded-2xl bg-[#E63946] hover:bg-[#C92A37] text-white text-[14.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة تحميل التطبيق</span>
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="w-full h-11 rounded-2xl border border-gray-200 hover:bg-gray-50 text-[#1A1A2E] text-[13px] font-bold cursor-pointer transition-colors"
            >
              إعادة ضبط البيانات المؤقتة
            </button>
          </div>
        </div>
      </div>
    );
  }
}
