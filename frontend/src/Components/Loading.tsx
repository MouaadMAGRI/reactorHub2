import './Loading.css';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
}

export const Loading = ({ size = 'md', fullPage }: LoadingProps) => (
  <div className={`loading ${fullPage ? 'loading--full' : ''}`}>
    <div className={`loading__spinner loading__spinner--${size}`}/>
  </div>
);