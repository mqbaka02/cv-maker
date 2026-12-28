export default function FormSegmentWrapper({children, additionalClsName}: {
    children: React.ReactNode,
    additionalClsName?: string
}) {
    return <div className={"border border-1 border-app-text-20 rounded-md sm:p-4 p-2 " + (additionalClsName?? "")}>
        {children}
    </div>;
};