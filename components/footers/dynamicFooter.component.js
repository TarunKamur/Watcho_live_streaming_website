import { appConfig } from "@/config/app.config";
import dynamic from "next/dynamic";

const ReeldramaFooter = dynamic(
  () =>
    import("@/components/footers/reeldrama-footer/reeldrama-footer.component")
);
const VestaFooter = dynamic(
  () => import("@/components/footers/vesta-footer/vesta-footer.component")
);
const FooterDefault = dynamic(
  () => import("@/components/footers/footer-default/footer-default.component")
);
const ChaupalFooter = dynamic(
  () => import("@/components/footers/chaupal_footer/chaupal-footer.component")
);

export default function DynamicFooter({ pagePath, contentLanguage }) {
  const components = {
    reeldramaFooter: ReeldramaFooter,
    vestaFooter: VestaFooter,
    chaupalFooter: ChaupalFooter,
    footer: FooterDefault,
    default: ChaupalFooter, // Default footer component
  };
  const ResolvedComponent =
    components?.[appConfig?.footer?.type] || components?.default; // Fallback for footer
  // eslint-disable-next-line react/jsx-props-no-spreading
  return <ResolvedComponent {...pagePath} contentLanguage={contentLanguage} />;
}
