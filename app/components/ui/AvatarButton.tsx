import { capitalizeFirstLetter } from "@/lib/utils";
import { AvatarProfilePhoto } from "@/untitledui/base/avatar/avatar-profile-photo";
import { ArrowLeftStartOnRectangleIcon, ArrowRightStartOnRectangleIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import Button from "./Button";
import { logoutAction } from "@/app/actions/auth";

let initialState: void;

export default function AvatarButton ({title, subtitle, imageURL}: {title: string[], subtitle: string, imageURL?: string}) {
    const [menuOpen, setMenuOpen]= useState<boolean>(false);
    const thisRef= useRef<HTMLDivElement>(null);
    const [state, formAction, isPending]= useActionState(logoutAction, initialState);

    useEffect(()=> {
        const handleClickOutside= (event: MouseEvent | TouchEvent)=> {
            if (thisRef.current && !thisRef.current.contains(event.target as Node))
                setMenuOpen(false);
        };

        if (menuOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("touchstart", handleClickOutside);
        }

        return ()=> {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
        };
    }, [menuOpen]);

    return <div className="flex items-center gap-2 cursor-pointer relative" role="button" tabIndex={0} ref={thisRef} onClick={()=> setMenuOpen(true)}>
        <div className="shrink-0 h-10 w-10">
            {
                imageURL?
                <Image src={imageURL} alt="Profile picture" />
                :
                <UserCircleIcon className="w-full" />
            }
        </div>
        <div className="flex flex-col gap-1 @xl:flex hidden">
            <div className="font-semibold text-black leading-[100%] text-[.90rem]">{title.map(t=> capitalizeFirstLetter(t)).join(" ")}</div>
            <div className="text-black/40 leading-[100%] text-[.90rem]">@{subtitle}</div>
        </div>
        <div className={`absolute py-4 px-4 bg-white rounded-md top-full right-0 w-max shadow-xl z-[998] transition-opacity duration-300 ${menuOpen? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
            <div className="flex flex-col items-center gap-2">
                <AvatarProfilePhoto alt={title.join("")} initials={title.map(t=> capitalizeFirstLetter(t)[0]).join("")} size="sm" />
                <h6 className="font-semibold text-black leading-[100%]">{title.map(t=> capitalizeFirstLetter(t)).join(" ")}</h6>
                <p className="text-black/40 leading-[100%]">@{subtitle}</p>
                <hr className="w-full" />
                <form action={logoutAction}>
                    <Button type="submit" loading={isPending} >
                        <ArrowRightStartOnRectangleIcon className="w-6 h-6" />
                        Sign Out
                    </Button>
                </form>
            </div>
        </div>
    </div>;
};