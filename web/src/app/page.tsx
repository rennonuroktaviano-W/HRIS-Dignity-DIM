import { siteConfig } from "@/lib/config";

export default function HomePage() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
        {siteConfig.name}
      </h1>
      <p className="mt-4 text-lg leading-8 text-foreground/75">
        {siteConfig.description}
      </p>
    </section>
  );
}
