export default function ContainerWrapper({children, additionalClsName}: {
    children: React.ReactNode,
    additionalClsName?: string
}) {
    return <div className={"w-full " + (additionalClsName?? "")}>
        <div className="w-full max-w-[112rem] mx-auto">
            {children}
        </div>
    </div>;
};