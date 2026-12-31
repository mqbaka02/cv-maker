export default function AppIcon({ className = "" }: { className?: string }) {
    return <span className={`app-icon ${className}`}>
        <img src="/breve-logo-large.svg" alt="Breve" className="app-icon-large" />
        <img src="/breve-logo-small.svg" alt="Breve" className="app-icon-small" />
    </span>;
};
