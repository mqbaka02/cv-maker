const TabTitle= ({title, icon}: {title: string, icon: React.ReactNode})=> {
    return <div className="flex items-center gap-3">
        <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-app-text-10 bg-app-background text-app-text-80 shadow-xs [&_svg]:size-5 [&_svg]:shrink-0"
        >
            {icon}
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-3">
            <h2 className="shrink-0 text-lg font-semibold tracking-tight text-app-text">{title}</h2>
            <div aria-hidden="true" className="h-px grow bg-linear-to-r from-app-text-20 to-transparent" />
        </div>
    </div>;
};

export default TabTitle;
