import Link from "next/link";
import { HireMe } from "@/components/HireMe";
import { serviceHref, type Service } from "@/lib/services";

/** The next step for a reader who may need this kind of work. */
export function HireCallout({ service }: { service?: Service }) {
    return (
        <aside
            aria-label="Work with Asif"
            className="no-print mt-14 border-t border-[var(--rule)] pt-9"
        >
            <p className="text-[1.3rem] leading-[1.45] text-[var(--foreground)] sm:text-[1.45rem]">
                Need something like this for your business?
            </p>
            <p className="mt-1.5 text-[1.08rem] leading-[1.6] sm:text-[1.14rem]">
                Tell me what you need on WhatsApp or by email.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
                <HireMe />
                <Link
                    href={service ? serviceHref(service.slug) : "/services/"}
                    className="action"
                >
                    {service ? service.heading : "See my services"}
                </Link>
            </div>
        </aside>
    );
}
