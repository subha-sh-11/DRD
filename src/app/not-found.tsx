import { Button } from "@/components/ui/Buttons";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[72vh] flex-col justify-center pt-40 pb-24">
      <p className="tag text-muted">Page not found</p>
      <h1 className="h1 mt-5 max-w-[14ch]">We couldn&rsquo;t find that page.</h1>
      <p className="mt-6 max-w-md text-[1.08rem] leading-relaxed">It may have moved. The home page is a good place to start.</p>
      <div className="mt-10">
        <Button href="/">Go to the home page</Button>
      </div>
    </section>
  );
}
