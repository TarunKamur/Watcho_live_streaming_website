import DynamicPage from '@/pages/[...dynamic]'
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from '@/services/seo.service';

export default function Home({ seodata }) {
  return (
    <>
     {seodata && <MetaTags seodata={seodata} />}
      <DynamicPage> </DynamicPage>
    </>
  )
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return  AddSeoTags(req, resolvedUrl, 'api');
}

