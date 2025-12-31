import Invoice from "@/components/invoice/invoice";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";

export default function ActivateVoucherPopup({ seodata }) {
  return (
    <>
      {seodata && <MetaTags seodata={seodata} noindex={true} />}

      <Invoice />
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return AddSeoTags(req, resolvedUrl, "no_crawl");
}
