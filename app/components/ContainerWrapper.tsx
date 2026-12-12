export default function ContainerWrapper({children, additionalClsName, innerClassName}: {
    children: React.ReactNode,
    additionalClsName?: string,
    innerClassName?: string,
}) {
    return <div className={"w-full " + (additionalClsName?? "")}>
        <div className={"w-[96%] max-w-[112rem] mx-auto overflow-hidden " + (innerClassName?? "")}>
            {children}
        </div>
    </div>;
};