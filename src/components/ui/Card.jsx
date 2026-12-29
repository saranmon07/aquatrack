/**
 * Standard white rounded card container with subtle soft shadow and dark mode support.
 */
export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-blue-100/70 bg-white p-5 shadow-card dark:border-slate-700/70 dark:bg-slate-800 ${className}`}
    >
      {children}
    </div>
  );
}
