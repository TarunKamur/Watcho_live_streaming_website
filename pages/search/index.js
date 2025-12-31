// import Search from "@/components/search/search.component";
// import Search1 from "@/components/searchv1/searchv1.component";
import SearchV3 from "@/components/searchv3/searchv3.component";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";

export default function SearchP({ seodata }) {
  return (
    <>
      {seodata && <MetaTags seodata={seodata} />}
      {/* <Search> </Search> */}
      {/* <Search1> </Search1> */}
      <SearchV3> </SearchV3>
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return AddSeoTags(req, resolvedUrl, "api");
}
