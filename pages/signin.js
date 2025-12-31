// import SignIn from "@/components/signin/signin.component";
import dynamic from "next/dynamic";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";

const SignIn = dynamic(() => import("@/components/signin/signin.component"), {
  ssr: false,
});

export default function SignInPage({ seodata }) {
  return (
    <>
      <MetaTags seodata={seodata} />
      <SignIn />
    </>
  );
}

export async function getServerSideProps({ req }) {
  return AddSeoTags(req, "signin", "api");
}
