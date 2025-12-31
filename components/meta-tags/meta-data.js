import { getAbsolutePathStaticJson } from "@/services/user.service";
import { getDynamicSchema } from "@/services/utility.service";
import Head from "next/head";
import { useRouter } from "next/router";
import { memo } from "react";

function MetaTags({ seodata, noindex }) {
  const { locale, asPath } = useRouter();

  const organizationSchemaObject = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Chaupal",
    url: "https://chaupal.com/",
    logo: "https://chaupal.com/logo.png",
    sameAs: [
      "https://www.facebook.com/ChaupalOTT/",
      "https://twitter.com/chaupalapp",
      "https://www.instagram.com/chaupal_app/",
      "https://www.youtube.com/c/ChaupalOTT",
    ],
  };

  const websiteSchemaObject = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Chaupal",
    url: "https://chaupal.com/",
  };

  let jsonLdData = {}; // Declare empty jsonLdData object for json-ld data
  if (seodata?.status) {
    jsonLdData = getDynamicSchema(seodata);
  }

  if (seodata === undefined || !seodata?.status) {
    <Head>
      <title>{process.env.title}</title>
    </Head>;
  }
  const setCanonicalTag = () => {
    if (seodata?.status) {
      let canTag = seodata?.response?.metaTags?.filter(
        (tag) => tag.tagType === "canonical"
      );
      if (canTag?.length > 0) {
        return <link rel={canTag[0]?.tagType} href={canTag[0]?.content} />;
      } else {
        return <link rel="canonical" href={`${process?.env?.host}${asPath}`} />;
      }
    }
  };

  return (
    <Head>
      {!!seodata?.response?.title ? (
        <title>{seodata?.response?.title}</title>
      ) : (
        <title>{process.env.title}</title>
      )}
      {!!noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow"></meta>
      )}

      {seodata?.response?.description && (
        <meta name="description" content={seodata?.response?.description} />
      )}
      {seodata?.response?.keywords && (
        <meta name="keywords" content={seodata?.response?.keywords} />
      )}
      {setCanonicalTag()}
      {seodata?.response?.metaTags &&
        seodata.response.metaTags.map((tag, i) => {
          if (tag.tagName == "name") {
            return (
              <meta
                name={tag.tagType}
                content={tag.content}
                key={tag.tagType}
              />
            );
          } else if (tag.tagName == "property") {
            let contentVar = tag.content;
            if (tag.tagType === "og:image") {
              contentVar = getAbsolutePathStaticJson(tag.content);
            }
            return (
              <meta
                property={tag.tagType}
                content={contentVar}
                key={tag.tagType}
              />
            );
          } else if (tag.tagName == "rel" && tag.tagType != "canonical") {
            return (
              <link rel={tag.tagType} href={tag.content} key={tag.tagType} />
            );
          }
        })}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchemaObject, null, 2),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchemaObject, null, 2),
        }}
      />
      {Object.keys(jsonLdData)?.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdData, null, 2),
          }}
        />
      )}
    </Head>
  );
}

export default memo(MetaTags);
