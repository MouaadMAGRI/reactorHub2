import './ErrorMessage.css';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorMessage = ({ message, onRetry }: ErrorMessageProps) => (
  <div className="error-msg">
    <div className="error-msg__icon">⚠</div>
    <p className="error-msg__text">{message}</p>
    {onRetry && (
      <button className="btn btn-ghost" onClick={onRetry}>Try again</button>
    )}
  </div>
);