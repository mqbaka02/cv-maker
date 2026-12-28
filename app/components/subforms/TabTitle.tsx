const TabTitle= ({title, icon}: {title: string, icon: React.ReactNode})=> {
    return <div className="flex items-center gap-3">
        <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border-secondary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] shadow-xs [&_svg]:size-5 [&_svg]:shrink-0"
        >
            {icon}
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-3">
            <h2 className="shrink-0 text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">{title}</h2>
            <div aria-hidden="true" className="h-px grow bg-linear-to-r from-[var(--color-border-primary)] to-transparent" />
        </div>
    </div>;
};

export default TabTitle;
