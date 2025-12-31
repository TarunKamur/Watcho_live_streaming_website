import dynamic from "next/dynamic";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";

const Artist = dynamic(
  () => import("@/components/artist/artist.component"),
  { ssr: false }
);

export default function Payments({ seodata }) {
  return (
    <>
      <MetaTags seodata={seodata} />
      <Artist />
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
    return AddSeoTags(req, resolvedUrl, "no_crawl")
}
