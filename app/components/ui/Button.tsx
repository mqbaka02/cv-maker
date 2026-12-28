import { MouseEventHandler } from "react";
import { LoadingIcon } from "../icons";
import { buttonBase, buttonColors } from "./buttonVariants";

export default function Button({children, onClick, loading, type}: {
    children: React.ReactNode,
    onClick?: MouseEventHandler<HTMLButtonElement>,
    loading?: boolean,
    type?: "button" | "submit",
}) {
    return <button onClick={onClick} className={`${buttonBase} ${buttonColors.primary} p-1 px-2 rounded-sm relative w-max`} disabled={loading} type={type?? "button"}>
        <div className={`flex items-center gap-2 transition-opacity duration-300 ${loading? "opacity-0" : "opcaity-100"}`}>
            {children}
        </div>
        <div className={`absolute top-0 bottom-0 right-0 left-0 flex items-center justify-center transition-opacity duration-300 ${!loading? "opacity-0" : "opcaity-100"}`}>
            <div className="animate-spin">
                <LoadingIcon />
            </div>
        </div>
    </button>;
};
