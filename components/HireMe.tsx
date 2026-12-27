"use client";

import { useRef } from "react";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const digits = siteConfig.phone.replace(/\D/g, "");

/** A button that opens the two quickest ways to reach Asif. */
export function HireMe({ className }: { className?: string }) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                className={cn("action is-main cursor-pointer", className)}
                onClick={() => dialogRef.current?.showModal()}
            >
                Hire me
            </button>
            <dialog
                ref={dialogRef}
                aria-label="Hire me"
                className="hire no-print"
                onClick={(event) => {
                    // The dialog itself is only hit outside its content
                    if (event.target === event.currentTarget) {
                        event.currentTarget.close();
                    }
                }}
            >
                <div className="hire-body">
                    <header>
                        <h2>Hire me</h2>
                        <button
                            type="button"
                            onClick={() => dialogRef.current?.close()}
                        >
                            Close
                        </button>
                    </header>
                    <div className="hire-row">
                        <span>WhatsApp</span>
                        <a
                            href={`https://wa.me/${digits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Message ${siteConfig.phone} on WhatsApp`}
                        >
                            {siteConfig.phone}
                        </a>
                        <a
                            href={`https://wa.me/${digits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Message ${siteConfig.phone} on WhatsApp`}
                            className="hire-side"
                        >
                            Message
                        </a>
                    </div>
                    <div className="hire-row">
                        <span>Email</span>
                        <a href={`mailto:${siteConfig.email}`}>
                            {siteConfig.email}
                        </a>
                        <CopyEmailButton email={siteConfig.email} />
                    </div>
                </div>
            </dialog>
        </>
    );
}
