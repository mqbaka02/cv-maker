import Image from "next/image";

export default function Loader () {
    return <div className="w-full h-screen flex items-center justify-center">
        <div className="animate-pulse">
            <Image src="/breve-logo-small.svg" alt="Breve Logo Small" className="" width={150} height={150} />
        </div>
    </div>;
};

export function ComponentLoader () {
    return <div className="w-full flex items-center justify-center">
        <div className="animate-pulse">
            <Image src="/breve-logo-small.svg" alt="Breve Logo Small" className="" width={150} height={150} />
        </div>
    </div>;
};