import Link from "next/link";
import { SERVICES, serviceHref } from "@/lib/services";

/** Every service in a line or two, each leading to its own page. */
export function ServiceList() {
    return (
        <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {SERVICES.map((service) => (
                <div key={service.slug}>
                    <dt className="font-serif text-[1.25rem]">
                        <Link
                            href={serviceHref(service.slug)}
                            className="editorial-link"
                        >
                            {service.name}
                        </Link>
                    </dt>
                    <dd className="mt-1.5 text-[1.06rem] leading-[1.55]">
                        {service.short}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
