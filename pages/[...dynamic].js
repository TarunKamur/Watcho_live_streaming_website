import Dynamic from "@/components/dynamic/dynamic.component";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";

export default function DynamicPage({ seodata }) {
  return (
    <>
      {seodata && <MetaTags seodata={seodata} />}
      <Dynamic />
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return AddSeoTags(req, resolvedUrl,'api');
}
