// import SignIn from "@/components/signin/signin.component";
import dynamic from "next/dynamic";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";

const ManageDevices = dynamic(
  () => import("@/components/managedevices/managedevices.component"),
  {
    ssr: false,
  }
);

export default function Manage_Devices({ seodata }) {
  return (
    <>
      <MetaTags seodata={seodata} />
      <ManageDevices />
    </>
  );
}

export async function getServerSideProps({ req }) {
  return AddSeoTags(req, "managedevice", "api");
}
