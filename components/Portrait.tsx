import Image from "next/image";
import { cn } from "@/lib/utils";
import portraitImg from "@/public/asif-cutout.webp";

/** Asif's photo with its background removed, standing in the night sky. */
export function Portrait({ className }: { className?: string }) {
    return (
        <div className={cn("portrait", className)}>
            <Image
                src={portraitImg}
                alt="Portrait of Asif Faisal"
                priority
                unoptimized
            />
        </div>
    );
}
