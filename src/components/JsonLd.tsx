import { certifications, education, experience, person, site, skillGroups } from "@/data/profile";

/** Who the site is about, on every page. */
export function JsonLd() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: person.name,
        alternateName: "Vivek Srivastava",
        url: site.url,
        image: `${site.url}${person.photo}`,
        email: `mailto:${person.email}`,
        jobTitle: "AI Engineer",
        description: site.description,
        worksFor: { "@type": "Organization", name: experience[0].company },
        alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
        knowsAbout: skillGroups.flatMap((g) => g.skills.map((s) => s.name)),
        knowsLanguage: ["en", "hi"],
        hasCredential: certifications.map((c) => ({
          "@type": "EducationalOccupationalCredential",
          name: c.name,
          recognizedBy: { "@type": "Organization", name: c.issuer },
        })),
        sameAs: Object.values(person.socials),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        publisher: { "@id": `${site.url}/#person` },
      },
    ],
  };
  return <Script data={graph} />;
}

/** Marks the home page, and only the home page, as the person's profile. */
export function ProfilePageJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "@id": `${site.url}/#profile`,
        url: site.url,
        name: site.title,
        mainEntity: { "@id": `${site.url}/#person` },
        inLanguage: "en",
      }}
    />
  );
}

function Script({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
