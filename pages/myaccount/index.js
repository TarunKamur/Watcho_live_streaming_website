import MyAccount from "@/components/MyAccount/myaccount.component";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";

export default function MobileAccountPage({ seodata }) {
  return (
    <>
      <MetaTags seodata={seodata} noindex={true} />
      <MyAccount />
    </>
  );
}

export async function getServerSideProps({ req }) {
  return AddSeoTags(req, "myaccount", "no_crawl");
}
