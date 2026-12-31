export default function AppIcon({ className = "" }: { className?: string }) {
    return <picture className={className}>
        <source media="(max-width: 39.999rem)" srcSet="/breve-logo-small.svg" />
        <img src="/breve-logo-large.svg" alt="Breve" className="h-9 w-auto sm:h-8" />
    </picture>;
};
