/**
 * Asif's schooling and family places, exactly as Asif gave them. Academic
 * results are left out on purpose. The Living Atlas maps these records; other
 * pages can reuse them.
 */

export interface Schooling {
    id: string;
    institution: string;
    shortName?: string;
    qualification: string;
    department?: string;
    /** Major, subject or group, under the name Asif used for it. */
    field: { label: "Major" | "Subject" | "Group"; value: string };
    session?: string;
    period: string;
    completion?: string;
    location: string;
}

export interface HomePlace {
    id: string;
    role: "Primary hometown" | "Family location" | "Current residence";
    /** Its part in Asif's life. */
    story: "Born here" | "Grew up here" | "Lives here now";
    name: string;
    /** From the smallest unit to the country. */
    address: readonly { label: string; value: string }[];
}

export const universityEducation: readonly Schooling[] = [
    {
        id: "just",
        institution: "Jashore University of Science and Technology",
        shortName: "JUST",
        qualification: "Bachelor of Business Administration (BBA)",
        department: "Finance and Banking",
        field: { label: "Major", value: "Finance & Banking" },
        session: "2019–2020",
        period: "January 2020 – December 2024",
        completion: "September 2025",
        location: "Jashore, Bangladesh",
    },
    {
        id: "titumir-college",
        institution: "Government Titumir College",
        qualification: "Bachelor of Business Administration (BBA)",
        field: { label: "Subject", value: "Accounting" },
        period: "December 2018 – December 2019",
        location: "Dhaka, Bangladesh",
    },
];

export const higherSecondaryEducation: readonly Schooling[] = [
    {
        id: "maheshpur-college",
        institution: "Maheshpur Government Degree College",
        qualification: "Higher Secondary Certificate (HSC)",
        field: { label: "Group", value: "Business Studies" },
        period: "2016–2018",
        location: "Maheshpur, Jhenaidah, Bangladesh",
    },
];

export const secondaryEducation: readonly Schooling[] = [
    {
        id: "habaspur-school",
        institution: "Habaspur High School",
        qualification: "Secondary School Certificate (SSC)",
        field: { label: "Group", value: "Business Studies" },
        period: "2010–2016",
        location: "Habaspur, Maheshpur, Jhenaidah, Bangladesh",
    },
];

export const familyLocations: readonly HomePlace[] = [
    {
        id: "makapur",
        role: "Family location",
        story: "Born here",
        name: "Makapur",
        address: [
            { label: "Village", value: "Makapur" },
            { label: "Upazila", value: "Chaugachha" },
            { label: "District", value: "Jashore" },
            { label: "Country", value: "Bangladesh" },
        ],
    },
    {
        id: "habaspur",
        role: "Primary hometown",
        story: "Grew up here",
        name: "Habaspur",
        address: [
            { label: "Village", value: "Habaspur" },
            { label: "Upazila", value: "Maheshpur" },
            { label: "District", value: "Jhenaidah" },
            { label: "Country", value: "Bangladesh" },
        ],
    },
];

export const currentResidence: HomePlace = {
    id: "uttara",
    role: "Current residence",
    story: "Lives here now",
    name: "Uttara, Dhaka",
    address: [
        { label: "Area", value: "Uttara" },
        { label: "City", value: "Dhaka" },
        { label: "Country", value: "Bangladesh" },
    ],
};
