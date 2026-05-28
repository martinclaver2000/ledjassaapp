export const LeDjassaLogo = ({ size = 22, className = "" }: { size?: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect x="2" y="3" width="11" height="11" rx="2" fill="currentColor" />
    <rect x="14" y="6" width="8" height="8" rx="1.5" fill="currentColor" />
    <rect x="8" y="16" width="5" height="5" rx="1" fill="currentColor" />
    <rect x="14" y="16" width="3" height="3" rx="0.5" fill="currentColor" />
  </svg>
);
