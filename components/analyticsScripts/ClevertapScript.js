import { appConfig } from "@/config/app.config";
import Script from "next/script";

const CleverTapScript = () => {
  const clevertapAccountId = process?.env?.clevertapAccountId;
  if (!appConfig?.analyticsConfig?.cleverTap) {
    return;
  }

  return (
    <>
      {/* <Script
        type="text/javascript"
        id="clevertap-registration"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('/clevertap_sw.js', { scope: '/' })
                .then(function(reg) {
                    // registration worked
                    console.log('Registration succeeded. Scope is ' + reg.scope);
                }).catch(function(error) {
                    // registration failed
                    //console.log('Registration failed with ' + error);
                });
            }
          `,
        }}
      /> */}
      <Script
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
             var clevertap = {event:[], profile:[], account:[], onUserLogin:[], notifications:[], privacy:[], region: 'in1'};
 // replace with the CLEVERTAP_ACCOUNT_ID with the actual ACCOUNT ID value from your Dashboard -> Settings page
clevertap.account.push({"id": ${JSON.stringify(clevertapAccountId)}});
clevertap.privacy.push({optOut: false}); //set the flag to true, if the user of the device opts out of sharing their data
clevertap.privacy.push({useIP: false}); //set the flag to true, if the user agrees to share their IP data
 (function () {
         var wzrk = document.createElement('script');
         wzrk.type = 'text/javascript';
         wzrk.async = true;
         wzrk.src = ('https:' == document.location.protocol ? 'https://d2r1yp2w7bby2u.cloudfront.net' : 'http://static.clevertap.com') + '/js/clevertap.min.js';        
         var s = document.getElementsByTagName('script')[0];
         s.parentNode.insertBefore(wzrk, s);
  })();
        `,
        }}
      />
    </>
  );
};

export default CleverTapScript;
