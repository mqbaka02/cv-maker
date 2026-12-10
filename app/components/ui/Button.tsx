import { MouseEventHandler } from "react";

export default function Button({children, onClick, loading, type}: {
    children: React.ReactNode,
    onClick?: MouseEventHandler<HTMLButtonElement>,
    loading?: boolean,
    type?: "button" | "submit",
}) {
    return <button onClick={onClick} className="bg-black text-white active:bg-red-500 p-1 px-2 rounded-sm cursor-pointer relative w-max" disabled={loading} type={type?? "button"}>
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

const LoadingIcon= ()=> {
    return <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
        <path d="M0 0h24v24H0z" fill="none" />
        <path fill="currentColor" d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8" />
    </svg>;
};