/* Support and legal copy for the store's support pages (/w-shop/returns-faq/, /terms-of-service/,
   /privacy-policy/). Copied verbatim from the Essentially W store on Fourthwall (the `source` of each), compared
   with it block by block on 2026-12-26; the only edits are links to Fourthwall's own copies of these pages, which now
   point at the local ones, and the link label "contact form" in Returns & FAQ, which reads "contact page"
   because support here is by email (QA-010). Server-only: pages read it in getStaticProps, so none of it ships in a JS bundle.

   Block text uses two inline marks: **bold** and [label](href). When Fourthwall's copy changes, update it here. */

export type PolicyBlock = { t: "h2" | "h3" | "p" | "li"; x: string };
export type PolicyDoc = { title: string; source: string; updated: string | null; blocks: PolicyBlock[] };
export type PolicyKey = "terms" | "privacy" | "returns";

export const POLICIES: Record<PolicyKey, PolicyDoc> = {
  "terms": {
    "title": "Terms of service",
    "source": "https://essentially-w-shop.fourthwall.com/pages/terms-of-service",
    "updated": "Last Updated: October 30, 2026",
    "blocks": [
      {
        "t": "p",
        "x": "Last Updated: October 30, 2026"
      },
      {
        "t": "p",
        "x": "Welcome, and thank you for your interest in Essentially W (“Creator,” “we,” or “us”) and our website at https://essentially-w-shop.fourthwall.com (the “Site”). These Terms of Service are a legally binding contract between Creator and each person who accesses or uses the Site (“End User,” “you,” or “your”) regarding general browsing and use of the Site. Any Products and Memberships made available on the Site are sold by Fourthwall, Inc. (“Fourthwall”) and are governed by Fourthwall’s [Merchandise Terms of Service](https://fourthwall.com/legal/merchandise-terms-of-service) displayed at checkout or otherwise made available to you. For the avoidance of doubt, these Terms apply only to your use of the Site and will not govern your purchase of any Products or Memberships."
      },
      {
        "t": "h3",
        "x": "PLEASE READ THE FOLLOWING TERMS CAREFULLY."
      },
      {
        "t": "p",
        "x": "**BY CLICKING “I ACCEPT,” OR BY OTHERWISE ACCESSING OR USING THE SITE**, YOU AGREE THAT YOU HAVE READ AND UNDERSTOOD, AND, AS A CONDITION TO YOUR USE OF THE SITE, YOU AGREE TO BE BOUND BY, THE FOLLOWING TERMS AND CONDITIONS, INCLUDING CREATOR’S PRIVACY POLICY (TOGETHER, THESE “**TERMS**”). IF YOU ARE NOT ELIGIBLE, OR DO NOT AGREE TO THE TERMS, THEN YOU DO NOT HAVE OUR PERMISSION TO USE THE SITE. YOUR USE OF THE SITE, AND CREATOR’S PROVISION OF THE SITE TO YOU, CONSTITUTES AN AGREEMENT BY CREATOR AND BY YOU TO BE BOUND BY THESE TERMS."
      },
      {
        "t": "h3",
        "x": "1. Creator Site Overview."
      },
      {
        "t": "p",
        "x": "We offer a website relating to Creator’s business. The Site may also permit you to browse and purchase merchandise, including physical products, digital products, and memberships (“Memberships” and, collectively with all other merchandise, \"Products\")."
      },
      {
        "t": "h3",
        "x": "2. Eligibility."
      },
      {
        "t": "p",
        "x": "You must be at least 13 years old to use the Site. By agreeing to these Terms, you represent and warrant to us that: (a) you are at least 13 years old; (b) you have not previously been suspended or removed from the Site; and (c) your registration and your use of the Site is in compliance with any and all applicable laws and regulations. If you are an entity, organization, or company, the individual accepting these Terms on your behalf represents and warrants that they have authority to bind you to these Terms and you agree to be bound by these Terms."
      },
      {
        "t": "h3",
        "x": "3. Accounts and Registration."
      },
      {
        "t": "p",
        "x": "To access any Membership purchased from Fourthwall or other features of the Site, you may be required to register for an account. When you register for an account, you may be required to provide us with some information about yourself, such as your name, email address, or other contact information. You agree that the information you provide to us is accurate and that you will keep it accurate and up-to-date at all times. When you register, you will be asked to provide a password. You are solely responsible for maintaining the confidentiality of your account and password, and you accept responsibility for all activities that occur under your account. If you believe that your account is no longer secure, then you must immediately notify us at [essentially-w-shop@support.fourthwall.com](mailto:essentially-w-shop@support.fourthwall.com)."
      },
      {
        "t": "h3",
        "x": "4. Licenses"
      },
      {
        "t": "p",
        "x": "**4.1. Limited License.** Subject to your complete and ongoing compliance with these Terms, Creator grants you, solely for your personal, non-commercial use, a limited, non-exclusive, non-transferable, non-sublicensable, revocable license to access and use the Site and any Memberships to which you have subscribed during the term of your subscription."
      },
      {
        "t": "p",
        "x": "**4.2. License Restrictions.** Except and solely to the extent such a restriction is impermissible under applicable law, you may not: (a) reproduce, distribute, publicly display, or publicly perform the Site; (b) make modifications to the Site; or (c) interfere with or circumvent any feature of the Site, including any security or access control mechanism. If you are prohibited under applicable law from using the Site, you may not use it."
      },
      {
        "t": "p",
        "x": "**4.3. Feedback.** If you choose to provide input and suggestions regarding problems with or proposed modifications or improvements to the Site or any Products (“Feedback”), then you hereby grant Creator an unrestricted, perpetual, irrevocable, non-exclusive, fully-paid, royalty-free right to exploit the Feedback in any manner and for any purpose, including to improve the Site and create other products and services and to share such Feedback with Fourthwall and Creator’s other service providers."
      },
      {
        "t": "h3",
        "x": "5. Ownership; Proprietary Rights."
      },
      {
        "t": "p",
        "x": "The Site is owned and operated by the Creator. The visual interfaces, graphics, design, compilation, information, data, computer code (including source code or object code), products, software, services, and all other elements of the Site and Products (“Materials”) provided by the Creator are protected by intellectual property and other laws. All Materials included in the Site are the property of Creator or its third party licensors. Except as expressly authorized by the Creator, you may not make use of the Materials. Creator reserves all rights to the Materials not granted expressly in these Terms."
      },
      {
        "t": "h3",
        "x": "6. Prohibited Conduct."
      },
      {
        "t": "p",
        "x": "BY USING THE SITE YOU AGREE NOT TO:"
      },
      {
        "t": "p",
        "x": "6.1. use the Site for any illegal purpose or in violation of any local, state, national, or international law;"
      },
      {
        "t": "p",
        "x": "6.2. violate, or encourage others to violate, any right of a third party, including by infringing or misappropriating any third party intellectual property right;"
      },
      {
        "t": "p",
        "x": "6.3. interfere with security-related features of the Site, including by: (i) disabling or circumventing features that prevent or limit use or copying of any content; or (ii) reverse engineering or otherwise attempting to discover the source code of any portion of the Site except to the extent that the activity is expressly permitted by applicable law;"
      },
      {
        "t": "p",
        "x": "6.4. interfere with the operation of the Site or any user’s enjoyment of the Site, including by: (i) uploading or otherwise disseminating any virus, adware, spyware, worm, or other malicious code; (ii) making any unsolicited offer or advertisement to another user of the Site; (iii) collecting personal information about another user or third party without consent; or (iv) interfering with or disrupting any network, equipment, or server connected to or used to provide the Site;"
      },
      {
        "t": "p",
        "x": "6.5. perform any fraudulent activity including impersonating any person or entity, claiming a false affiliation, accessing any other Site account without permission, or falsifying your age or date of birth;"
      },
      {
        "t": "p",
        "x": "6.6. sell or otherwise transfer the access granted under these Terms or any Materials or any right or ability to view, access, or use any Materials; or"
      },
      {
        "t": "p",
        "x": "6.7. attempt to do any of the acts described in this Section 6 or assist or permit any person in engaging in any of the acts described in this Section 6."
      },
      {
        "t": "h3",
        "x": "7. Modification of these Terms."
      },
      {
        "t": "p",
        "x": "We reserve the right to change these Terms on a going-forward basis at any time. If we make material changes, we will provide notice as required by applicable law. Your continued use of the Site after the effective date of updated Terms means you agree to the updated Terms. If you violate any provision of these Terms, your authorization to access the Site and these Terms automatically terminate. In addition, Creator may suspend or terminate your access to the Site as permitted by applicable law. You may terminate your account and these Terms at any time by contacting customer service at [essentially-w-shop@support.fourthwall.com](mailto:essentially-w-shop@support.fourthwall.com)."
      },
      {
        "t": "h3",
        "x": "8. Effect of Termination."
      },
      {
        "t": "p",
        "x": "Upon termination of these Terms: (a) your license rights will terminate and you must immediately cease all use of the Site; (b) you will no longer be authorized to access your account or the Site; (c) you must pay Creator any unpaid amount that was due prior to termination; and (d) all payment obligations accrued prior to termination and Sections 4.3, 5, 10, 11, and 12 will survive."
      },
      {
        "t": "h3",
        "x": "9. Modification of the Site."
      },
      {
        "t": "p",
        "x": "Creator reserves the right to modify or discontinue the Site at any time (including by limiting or discontinuing certain features of the Site), temporarily or permanently, without notice to you. Creator will have no liability for any change to the Site or any suspension or termination of your access to or use of the Site."
      },
      {
        "t": "h3",
        "x": "10. Indemnity."
      },
      {
        "t": "p",
        "x": "To the fullest extent permitted by law, you are responsible for your use of the Site, and you will defend and indemnify Creator and its officers, directors, employees, consultants, affiliates, subsidiaries and agents and Fourthwall (together, the “Creator Entities”) from and against every claim brought by a third party, and any related liability, damage, loss, and expense, including reasonable attorneys’ fees and costs, arising out of or connected with: (a) your unauthorized use of, or misuse of, the Site; (b) your violation of any portion of these Terms, any representation, warranty, or agreement referenced in these Terms, or any applicable law or regulation; (c) your violation of any third party right, including any intellectual property right or publicity, confidentiality, other property, or privacy right; or (d) any dispute or issue between you and any third party. We reserve the right, at our own expense, to assume the exclusive defense and control of any matter otherwise subject to indemnification by you (without limiting your indemnification obligations with respect to that matter), and in that case, you agree to cooperate with our defense of those claims."
      },
      {
        "t": "h3",
        "x": "11. Disclaimers; No Warranties"
      },
      {
        "t": "p",
        "x": "THE SITE AND ALL MATERIALS AND CONTENT AVAILABLE THROUGH THE SITE ARE PROVIDED “AS IS” AND ON AN “AS AVAILABLE” BASIS. CREATOR DISCLAIMS ALL WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, RELATING TO THE SITE AND ALL MATERIALS AND CONTENT AVAILABLE THROUGH THE SITE, INCLUDING: (A) ANY IMPLIED WARRANTY OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, QUIET ENJOYMENT, OR NON-INFRINGEMENT; AND (B) ANY WARRANTY ARISING OUT OF COURSE OF DEALING, USAGE, OR TRADE. CREATOR DOES NOT WARRANT THAT THE SITE OR ANY PORTION OF THE SITE WILL BE UNINTERRUPTED, SECURE, OR FREE OF ERRORS, VIRUSES, OR OTHER HARMFUL COMPONENTS, AND CREATOR DOES NOT WARRANT THAT ANY OF THOSE ISSUES WILL BE CORRECTED."
      },
      {
        "t": "p",
        "x": "NO ADVICE OR INFORMATION, WHETHER ORAL OR WRITTEN, OBTAINED BY YOU FROM THE SITE OR CREATOR ENTITIES OR ANY MATERIALS OR CONTENT AVAILABLE THROUGH THE SITE WILL CREATE ANY WARRANTY REGARDING ANY OF THE CREATOR ENTITIES OR THE SITE THAT IS NOT EXPRESSLY STATED IN THESE TERMS. WE ARE NOT RESPONSIBLE FOR ANY DAMAGE THAT MAY RESULT FROM THE SITE AND YOUR DEALING WITH ANY OTHER SITE USER. YOU UNDERSTAND AND AGREE THAT YOU USE ANY PORTION OF THE SITE AT YOUR OWN DISCRETION AND RISK, AND THAT WE ARE NOT RESPONSIBLE FOR ANY DAMAGE TO YOUR PROPERTY (INCLUDING YOUR COMPUTER SYSTEM OR MOBILE DEVICE USED IN CONNECTION WITH THE SITE) OR ANY LOSS OF DATA, INCLUDING USER CONTENT."
      },
      {
        "t": "p",
        "x": "NOTHING IN THESE TERMS LIMITS ANY NON-WAIVABLE RIGHTS YOU MAY HAVE UNDER APPLICABLE CONSUMER PROTECTION LAWS."
      },
      {
        "t": "p",
        "x": "THE LIMITATIONS IN THIS SECTION 11 WILL APPLY EVEN IF ANY LIMITED REMEDY FAILS OF ITS ESSENTIAL PURPOSE."
      },
      {
        "t": "h3",
        "x": "12. Miscellaneous"
      },
      {
        "t": "p",
        "x": "**12.1. General Terms.** These Terms, together with the Privacy Policy and any other agreements expressly incorporated by reference into these Terms, are the entire and exclusive understanding and agreement between you and Creator regarding your use of the Site. You may not assign or transfer these Terms or your rights under these Terms, in whole or in part, by operation of law or otherwise, without our prior written consent. We may assign these Terms at any time without notice or consent. The failure to require performance of any provision will not affect our right to require performance at any other time after that, nor will a waiver by us of any breach or default of these Terms, or any provision of these Terms, be a waiver of any subsequent breach or default or a waiver of the provision itself. Use of section headers in these Terms is for convenience only and will not have any impact on the interpretation of any provision. Throughout these Terms the use of the word “including” means “including but not limited to”. If any part of these Terms is held to be invalid or unenforceable, the unenforceable part will be given effect to the greatest extent possible, and the remaining parts will remain in full force and effect."
      },
      {
        "t": "p",
        "x": "**12.2. Governing Law.** These Terms are governed by the laws of the State of California without regard to conflict of law principles. You and Creator submit to the personal and exclusive jurisdiction of the state courts and federal courts located within San Francisco County, California for resolution of any lawsuit or court proceeding permitted under these Terms."
      },
      {
        "t": "p",
        "x": "**12.3. Privacy Policy.** Please read the [Creator Privacy Policy](/privacy-policy/) carefully for information relating to our collection, use, storage, disclosure of your personal information. The Creator Privacy Policy is incorporated by this reference into, and made a part of, these Terms."
      },
      {
        "t": "p",
        "x": "**12.4. Additional Terms.** Your use of the Site is subject to all additional terms, policies, rules, or guidelines applicable to the Site or certain features of the Site that we may post on or link to from the Site (the “Additional Terms”). All Additional Terms are incorporated by this reference into, and made a part of, these Terms."
      },
      {
        "t": "p",
        "x": "**12.5. Consent to Electronic Communications.** By using the Site, you consent to receiving certain electronic communications from us as further described in our Privacy Policy. Please read our Privacy Policy to learn more about our electronic communications practices. You agree that any notices, agreements, disclosures, or other communications that we send to you electronically will satisfy any legal communication requirements, including that those communications be in writing."
      },
      {
        "t": "p",
        "x": "**12.6. Contact Information.** The Site is offered by Essentially W. You may contact us by sending correspondence by emailing us at [essentially-w-shop@support.fourthwall.com](mailto:essentially-w-shop@support.fourthwall.com)."
      },
      {
        "t": "p",
        "x": "**12.7. Notice to California Residents.** If you are a California resident, under California Civil Code Section 1789.3, you may contact the Complaint Assistance Unit of the Division of Consumer Services of the California Department of Consumer Affairs in writing at 1625 N. Market Blvd., Suite S-202, Sacramento, California 95834, or by telephone at (800) 952-5210 in order to resolve a complaint regarding the Site or to receive further information regarding use of the Site."
      },
      {
        "t": "p",
        "x": "**12.8. No Support.** We are under no obligation to provide support for the Site. In instances where we may offer support, the support will be subject to published policies."
      },
      {
        "t": "p",
        "x": "**12.9. International Use.** The Site is controlled and operated from the United States. Access to the Site from countries or territories or by individuals where such access is illegal is prohibited. If you access or use the Site from outside the United States, you are responsible for complying with applicable local laws, subject to any non-waivable rights you may have under applicable consumer protection laws."
      }
    ]
  },
  "privacy": {
    "title": "Privacy Policy",
    "source": "https://essentially-w-shop.fourthwall.com/pages/privacy-policy",
    "updated": "Last Updated: October 30, 2026",
    "blocks": [
      {
        "t": "p",
        "x": "Last Updated: October 30, 2026"
      },
      {
        "t": "p",
        "x": "This privacy policy (this “Privacy Policy”) describes the practices of Essentially W (“Essentially W,” “we,” “our,” and “us”) with respect to the personal information we collect from or about you when you use our websites or services (collectively, the “Services”). If you are located in the European Economic Area (“EEA”), the United Kingdom, or Switzerland, “Personal Information” means any information relating to an identified or identifiable individual."
      },
      {
        "t": "p",
        "x": "Products and memberships on the Services are sold by Fourthwall, Inc. (“Fourthwall”), our merchandising partner and merchant of record, which also processes donations. Fourthwall uses the information you provide at checkout to complete and support your transaction as an independent controller under Fourthwall’s [Privacy Policy](https://fourthwall.com/legal/privacy-policy), and shares order and customer details with us. Fourthwall’s [Merchandise Privacy Policy](https://fourthwall.com/legal/merchandise-privacy-policy) explains how Fourthwall handles your order information. Fourthwall also hosts our website and provides certain services to us, such as analytics and message delivery. We, not Fourthwall, are responsible for our own content, communications, marketing, mailing lists, giveaways, and any apps, embeds, scripts, or integrations we add."
      },
      {
        "t": "h2",
        "x": "What information do we collect?"
      },
      {
        "t": "h3",
        "x": "Personal information you provide:"
      },
      {
        "t": "p",
        "x": "We collect certain Personal Information you provide to us through:"
      },
      {
        "t": "li",
        "x": "Your access or use of the Services;"
      },
      {
        "t": "li",
        "x": "Your electronic communications with us, such as when you inquire about the Services, including in regard to the merchandise and other products available through our website;"
      },
      {
        "t": "li",
        "x": "Your subscription to our newsletters or updates;"
      },
      {
        "t": "li",
        "x": "Your registration for membership offerings available through the Services;"
      },
      {
        "t": "li",
        "x": "Your participation in giveaways, contests, or other promotions we run; and"
      },
      {
        "t": "li",
        "x": "Your offline communications with us, such as in-person communications."
      },
      {
        "t": "p",
        "x": "The Personal Information we collect when you provide it directly to us may include, but is not limited to, the following types of information:"
      },
      {
        "t": "li",
        "x": "**Account Information:** When you create an account with us, we will collect information associated with your account, including, to the extent applicable, your name, contact information, and membership and transaction history."
      },
      {
        "t": "li",
        "x": "**Purchase/Registration Information:** When you make a purchase or attempt to make a purchase using the Services, Fourthwall collects your name, email address, shipping address, and phone number as the seller and shares order details with us."
      },
      {
        "t": "li",
        "x": "**Financial Information:** When you make a purchase using the Services, Fourthwall and its payment providers may collect the payment information you are required to provide when making such purchase."
      },
      {
        "t": "li",
        "x": "**Transaction Information:** When you make a purchase using the Services, we receive from Fourthwall information about the transaction, such as the purchase amount, product purchased, and date of purchase."
      },
      {
        "t": "li",
        "x": "**Communications:** When you communicate with us, we collect your name, contact information, and the content of any messages you send us. Messages sent to our support email address go to Fourthwall’s support team, which forwards messages intended for us to us."
      },
      {
        "t": "p",
        "x": "You are not required to provide any information to us, but some features of the Services may not be accessible to you unless you provide certain information."
      },
      {
        "t": "h3",
        "x": "Personal information you automatically provide when you use the Services:"
      },
      {
        "t": "p",
        "x": "We or certain of our vendors may collect the following Personal Information that you automatically provide when you use or interact with the Services:"
      },
      {
        "t": "li",
        "x": "**Log Data:** We may collect information that your browser or device automatically sends us when you interact with the Services, such as your IP address, your browser type and settings, and the date and time of your interaction with the Services. Certain of our vendors may collect this information on our behalf."
      },
      {
        "t": "li",
        "x": "**Usage Data:** We may collect information about the way you use the Services, such as the frequency of your use, the types of content that you view or engage with, the actions you take, and ways in which you navigate the Services. Certain of our vendors may collect this information on our behalf."
      },
      {
        "t": "li",
        "x": "**Device Information:** We may collect information about the device you use to interact with the Services, such as the name of the device, the device’s unique identifiers (e.g., IDFA or Android ID), and its operating system. Certain of our vendors may collect this information on our behalf."
      },
      {
        "t": "li",
        "x": "**Location Information:** We may collect information about your general location that we infer from your IP address. Certain of our vendors may collect this information on our behalf."
      },
      {
        "t": "li",
        "x": "**Cookies, other Tracking Technologies and Analytics:** We and those of our vendors that provide us online analytics products may use cookies, clear GIFs, pixel tags, and other tracking technologies to collect information about your interactions with the Services and about the computers and devices (including mobile devices) you use to access the Services. These technologies help us understand user behavior, personalize preferences, perform research and analytics, and improve the Services. With these technologies, for example, we or our vendors may be able to tailor the Services to your needs, save your password in password-protected areas, track the pages you visit, help us manage content, and compile statistics about usage of the Services. We or our vendors also may use certain of these technologies in emails we send to you and other users to help us track email response rates, identify when our emails are viewed, and track whether our emails are forwarded."
      },
      {
        "t": "p",
        "x": "You can choose to accept or decline cookies. Most web browsers automatically accept cookies, but your browser may allow you to modify your browser settings to decline cookies if you prefer. If you disable cookies, you may be prevented from taking full advantage of the Services, because the Services may not function properly. You can manage your consent for this website here. Fourthwall also uses cookies for checkout, fraud prevention, and its own analytics and advertising, as described in Fourthwall’s [Merchandise Privacy Policy](https://fourthwall.com/legal/merchandise-privacy-policy)."
      },
      {
        "t": "h3",
        "x": "Personal information we receive from third parties:"
      },
      {
        "t": "p",
        "x": "We may also collect Personal Information when it is provided to us by Fourthwall (for example, order and customer details) and the other vendors we use in connection with providing you the Services. We may combine the Personal Information you provide us, either directly or automatically, when you use or interact with the Services, with the Personal Information we obtain from such third parties."
      },
      {
        "t": "h2",
        "x": "How do we use Personal Information?"
      },
      {
        "t": "p",
        "x": "We use Personal Information for the following purposes:"
      },
      {
        "t": "li",
        "x": "To provide, maintain, improve, and enhance the Services;"
      },
      {
        "t": "li",
        "x": "To communicate with you, provide you with updates and other information related to the Services, provide information that you request, respond to comments and questions, and otherwise provide support;"
      },
      {
        "t": "li",
        "x": "To understand and analyze how you use the Services and to develop new products, services, and features;"
      },
      {
        "t": "li",
        "x": "To investigate and prevent fraud, and respond to trust and safety issues that may arise;"
      },
      {
        "t": "li",
        "x": "To provide the memberships, benefits, and other offerings you obtain through the Services;"
      },
      {
        "t": "li",
        "x": "To protect the safety and integrity of our users, employees, other parties, members of the public, and the Services;"
      },
      {
        "t": "li",
        "x": "For marketing purposes;"
      },
      {
        "t": "li",
        "x": "To conduct analysis and develop insights that enable us to operate, protect, make informed decisions, and report on our business;"
      },
      {
        "t": "li",
        "x": "For compliance purposes, including enforcing our legal rights, or as may be required by applicable laws and regulations or requested by any judicial process or governmental agency; and"
      },
      {
        "t": "li",
        "x": "For any other purpose for which we provide notice to you."
      },
      {
        "t": "p",
        "x": "**Aggregated or De-Identified Information:** We may aggregate or de-identify Personal Information so that it can no longer be used to identify you. We may use aggregated or de-identified information for any purpose, including, without limitation, to improve and add features to the Services, to conduct research and for other similar purposes. We may also share aggregated or de-identified information with third parties, including without limitation, advertisers, promotional partners, sponsors and event promoters. We may collect aggregated or de-identified information through the Services, through cookies, and through other means described in this Privacy Policy. We will maintain and use aggregated or de-identified information in anonymous or de-identified form, and we will not attempt to reidentify the information, unless required by law."
      },
      {
        "t": "h2",
        "x": "Disclosure of Personal Information"
      },
      {
        "t": "p",
        "x": "We may disclose Personal Information to the following third parties or in the following circumstances without providing further notice to you:"
      },
      {
        "t": "li",
        "x": "**Affiliates:** We may disclose Personal Information to our affiliated entities, including our subsidiaries."
      },
      {
        "t": "li",
        "x": "**Vendors and other Service Providers:** We may disclose Personal Information to vendors and independent contractors who perform services on our behalf, including Fourthwall, which hosts and operates our website and provides services such as analytics and message delivery on our behalf, and the email marketing, analytics, advertising, and other tools we choose to connect to the Services. Our vendors and independent contractors provide such services as: data storage, analytics, billing, marketing, product content and features, customer service, security, fraud prevention, and legal services."
      },
      {
        "t": "li",
        "x": "**Safety and Protection of Us and Others:** We may disclose Personal Information to appropriate third parties if we believe in good faith that doing so is necessary or appropriate to protect or defend the rights, safety, or property of us or other parties, including to defend or enforce this Privacy Policy or any other contractual arrangement between you and us."
      },
      {
        "t": "li",
        "x": "**Legal Requirements:** We may disclose Personal Information to government authorities or other third parties if we believe in good faith that doing so is necessary or appropriate to comply with any law enforcement, legal, or regulatory process, such as to respond to a warrant, subpoena, court order, or other applicable laws and regulations."
      },
      {
        "t": "li",
        "x": "**Business Transfers:** We may disclose Personal Information to counterparties or their service providers in any strategic transaction, reorganization, bankruptcy, receivership, or transition of service to another provider in connection with the diligence process for any such transaction."
      },
      {
        "t": "li",
        "x": "**Consent/At Your Direction:** We may disclose Personal Information to nonaffiliated third parties if you give us consent to do so."
      },
      {
        "t": "h2",
        "x": "Online Analytics and Tailored Advertising"
      },
      {
        "t": "h3",
        "x": "Online Analytics:"
      },
      {
        "t": "p",
        "x": "The Services may use analytics services provided by Fourthwall on our behalf and third-party web analytics services we choose to connect, such as Google Analytics. These vendors use the sort of technology described in the “Personal information you automatically provide when you use the Services” section above to help us analyze how you use the Services, including by noting the third-party website from which you arrive. The information collected by this technology will be disclosed to or collected directly by these vendors, who use the information to evaluate your use of the Services. The Services also use Google Analytics for certain purposes related to advertising, as described in the following section. To prevent Google Analytics from using your information for analytics, you may install the Google Analytics Opt-Out Browser Add-on."
      },
      {
        "t": "h3",
        "x": "Tailored Advertising:"
      },
      {
        "t": "p",
        "x": "Where we connect advertising tools to the Services (such as the Meta Pixel, TikTok Pixel, or Google Ads), the Services also make use of third-party advertising technologies to place cookies or other tracking technologies on your computer, mobile phone, or other device to collect information about your use of the Services in order to (a) inform, optimize, and serve marketing content based on past visits to our websites and other sites and (b) report how marketing content impressions and interactions with these marketing impressions are related to visits to our websites. The Services also allow other unaffiliated parties (e.g., ad networks and ad servers such as Google Analytics) to serve tailored marketing to you and to access their own cookies or other tracking technologies on your computer, mobile phone, or other device you use to access the Services. Those parties that use these technologies may offer you a way to opt out of targeted advertising, as described below. You may receive tailored advertising on your computer through a web browser. Cookies may be associated with information linked to or derived from data you voluntarily have submitted to the Services (e.g., your email address) that may be disclosed to a vendor in hashed, non-human-readable form."
      },
      {
        "t": "p",
        "x": "If you are interested in more information about tailored browser advertising and how you can generally control cookies from being put on your computer to deliver tailored marketing, you may visit the [Digital Advertising Alliance’s (“DAA”) Consumer Opt-Out Link](http://www.aboutads.info/choices) and/or the [European Interactive Digital Advertising Alliance](http://youronlinechoices.eu/) to opt-out of receiving tailored advertising from companies that participate in those programs. To opt out of Google Analytics for Display Advertising or customize Google Display Network ads, you can visit the [Google Ads Settings page](https://www.google.com/settings/ads). Please note that to the extent advertising technology is integrated into the Services, you may still receive advertising content even if you opt out of tailored advertising. In that case, the advertising content may not be tailored to your interests. Also, we do not control any of the above opt-out links and are not responsible for any choices you make using these mechanisms or the continued availability or accuracy of these mechanisms. If your browsers are configured to reject cookies when you visit these opt-out pages, or you subsequently erase your cookies, use a different computer or change web browsers, your opt-out may no longer be effective."
      },
      {
        "t": "h2",
        "x": "What are your rights with respect to your Personal Information?"
      },
      {
        "t": "p",
        "x": "Depending on your location, and to the extent the applicable data privacy laws of that jurisdiction apply to our collection of Personal Information as described in this Privacy Policy, you may have certain rights with respect to the Personal Information we collect, including:"
      },
      {
        "t": "li",
        "x": "The right to access your Personal Information;"
      },
      {
        "t": "li",
        "x": "The right to receive information about how we process your Personal Information;"
      },
      {
        "t": "li",
        "x": "The right to correct inaccurate Personal Information;"
      },
      {
        "t": "li",
        "x": "The right to delete Personal Information;"
      },
      {
        "t": "li",
        "x": "The right to transfer your Personal Information to a third party;"
      },
      {
        "t": "li",
        "x": "The right to restrict how we process your Personal Information;"
      },
      {
        "t": "li",
        "x": "The right to object to how we process your Personal Information, including for direct marketing; and"
      },
      {
        "t": "li",
        "x": "The right to lodge a complaint with your local data protection authority."
      },
      {
        "t": "p",
        "x": "The exact scope of these rights depends on your location, and whether we are subject to the applicable data privacy laws of such jurisdiction. To learn more about your rights or to exercise them, please contact us at essentially-w-shop@support.fourthwall.com. We may request you provide us with information necessary to confirm your identity before responding to your request. For Fourthwall’s own processing, please contact Fourthwall as described in Fourthwall’s [Privacy Policy](https://fourthwall.com/legal/privacy-policy)."
      },
      {
        "t": "h2",
        "x": "Residents of the European Economic Area, United Kingdom and Switzerland"
      },
      {
        "t": "p",
        "x": "Essentially W is considered the “data controller” of the Personal Information we handle under this Privacy Policy. Fourthwall is a separate controller for its processing as the seller and for running, securing, and improving its platform, and is our processor when it processes Personal Information on our behalf (for example, to host our website, provide analytics, or deliver our messages). In other words, we are responsible for deciding how to collect, use and disclose this data, subject to applicable law. The laws of some jurisdictions such as the laws of the European Economic Area, the United Kingdom and Switzerland require data controllers to tell you about the legal grounds they rely on for using or disclosing of your Personal Information. To the extent those laws apply, our legal grounds are as follows:"
      },
      {
        "t": "li",
        "x": "**Contractual Necessity:** We may use or disclose Personal Information to honor our contractual commitments to you. For example, we will process your Personal Information to comply with our agreements with you, and to honor our commitments in any contracts that we have with you."
      },
      {
        "t": "li",
        "x": "**With Your Consent:** Where required by law, and in some other cases, we use or disclose Personal Information on the basis of your consent. You may withdraw any consent you previously provided to us regarding the processing of your Personal Information, at any time and free of charge. We will apply your preferences going forward and this will not affect the lawfulness of the processing that occurred before you withdrew your consent."
      },
      {
        "t": "li",
        "x": "**Legitimate Interests:** In many cases, we use or disclose Personal Information on the grounds that it furthers our legitimate business interests in ways that are not overridden by the interests or fundamental rights and freedoms of the affected individuals, such as in connection with providing customer service, offering or providing certain promotional activities, analyzing and improving our business, providing security for the Services, preventing fraud, and managing legal issues."
      },
      {
        "t": "li",
        "x": "**Legal Compliance:** We need to use and disclose Personal Information in certain ways to comply with our legal obligations, such as to comply with tax and accounting obligations."
      },
      {
        "t": "h2",
        "x": "Shine the Light"
      },
      {
        "t": "p",
        "x": "Under California’s “Shine the Light” law, California residents may request certain information regarding our disclosure of your information to third parties for their direct marketing purposes. We do not disclose your information to third parties for their direct marketing purposes."
      },
      {
        "t": "h2",
        "x": "Children’s Privacy"
      },
      {
        "t": "p",
        "x": "We do not knowingly collect, maintain, or use Personal Information of children under 13 years of age, and no part of our Services are directed to children. If you learn that a child has provided us with Personal Information in violation of this Privacy Policy, then you may alert us at essentially-w-shop@support.fourthwall.com."
      },
      {
        "t": "h2",
        "x": "Security"
      },
      {
        "t": "p",
        "x": "We protect your personal information by using physical and electronic safeguards designed to improve the security of the personal information we maintain. However, as no electronic transmission or storage of personal information can be entirely secure, we can make no guarantees as to the security or privacy of your personal information."
      },
      {
        "t": "h2",
        "x": "Retention"
      },
      {
        "t": "p",
        "x": "We keep your Personal Information for the time necessary for the purposes for which it is processed. The length of time for which we retain Personal Information depends on the purposes for which we collected and use it and your choices, after which time we may delete and/or aggregate it. We may also retain and use Personal Information as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements."
      },
      {
        "t": "h2",
        "x": "International Transfers"
      },
      {
        "t": "p",
        "x": "We and our vendors, including Fourthwall, may store and process Personal Information in the United States and other countries outside the United States which may have data protection laws that differ from the laws of your country. Where required by applicable law, we use appropriate safeguards for these transfers, such as standard contractual clauses. You can contact us for more information about these safeguards and email us at essentially-w-shop@support.fourthwall.com for a copy."
      },
      {
        "t": "h2",
        "x": "Third-Party Links and Services"
      },
      {
        "t": "p",
        "x": "The Services may contain links to other websites, products, or services that we do not own or operate. We are not responsible for the privacy practices of these third parties. Please be aware that this Privacy Policy does not apply to your activities on these third-party services or to any Personal Information you disclose to these third parties. We encourage you to read their privacy policies before providing any personal information to them."
      },
      {
        "t": "h2",
        "x": "Changes to this Privacy Policy"
      },
      {
        "t": "p",
        "x": "We may change this Privacy Policy to reflect changes in the law, our information practices or the features of the Services. We will indicate the date of the most recent update to the Privacy Policy at the beginning of the Privacy Policy. By continuing to use the Services, you are confirming that you have read and understood the latest version of this Privacy Policy."
      },
      {
        "t": "h2",
        "x": "Contact Us"
      },
      {
        "t": "p",
        "x": "If you have questions about this Privacy Policy, please contact us at essentially-w-shop@support.fourthwall.com. For questions about Fourthwall’s own processing of your Personal Information, please contact Fourthwall at privacy@fourthwall.com."
      }
    ]
  },
  "returns": {
    "title": "Returns & FAQ",
    "source": "https://essentially-w-shop.fourthwall.com/pages/returns-faq",
    "updated": null,
    "blocks": [
      {
        "t": "p",
        "x": "We want to make sure you love your order, and quality is guaranteed. If there is a print error or visible quality issue, we’ll replace or refund it. For any quality issues, be sure to provide clear photos of the products on a flat, well-lit surface and include this in your message via our [contact page](/contact/). This quick and simple step will help us provide a speedy resolution."
      },
      {
        "t": "p",
        "x": "Because products are made to order, we do not accept general returns or sizing-related returns unless statutory rights apply. For such returns, the customer is responsible for the direct cost of return shipping. Nothing on this page limits any non-waivable rights you may have under applicable consumer protection laws."
      },
      {
        "t": "p",
        "x": "Please read below for more details:"
      },
      {
        "t": "h2",
        "x": "Cancellations"
      },
      {
        "t": "h3",
        "x": "Product Orders Cancellation Policy"
      },
      {
        "t": "p",
        "x": "All of our products are made to order, especially for you. If you wish to cancel or amend your order, please use the link provided in your confirmation email. You can edit your order for a short time after you place it, until it goes to production."
      },
      {
        "t": "p",
        "x": "Once your order has gone to production, you may be eligible for a replacement/resolution, depending on the situation. After you’ve received your order, you have 30 days to address any quality issues. Statutory rights may also allow you to cancel or return your order."
      },
      {
        "t": "h3",
        "x": "Donations and Tips Cancellation Policy"
      },
      {
        "t": "p",
        "x": "Please note that donations and tips are non-cancellable and non-refundable. Once you have completed your checkout for donations or tips, we cannot cancel or refund it."
      },
      {
        "t": "h2",
        "x": "Damaged/Quality Issues"
      },
      {
        "t": "p",
        "x": "For the fastest resolution, please include a photograph demonstrating the quality issue of the print or the damaged area of the item, along with your order number. The most optimal pictures are on a flat surface, with the tag and error clearly displayed."
      },
      {
        "t": "p",
        "x": "Please contact us with these details via our [contact page](/contact/)."
      },
      {
        "t": "h2",
        "x": "Refunds Policies"
      },
      {
        "t": "h3",
        "x": "Product Orders Refund Policy"
      },
      {
        "t": "p",
        "x": "Because products are made to your order, they are generally non-refundable except for those with verified quality issues or where statutory rights apply. Orders are non-refundable unless they meet these requirements and, for quality issues, you provide support with a photograph demonstrating the quality issue."
      },
      {
        "t": "p",
        "x": "PayPal: Any refunds processed will show back up in your PayPal account balance within 24 business hours."
      },
      {
        "t": "p",
        "x": "Credit Card: Any refunds processed via your credit/debit card will show back up in your bank account within 7 to 10 business days, depending on your bank."
      },
      {
        "t": "h3",
        "x": "Donations and Tips Refund Policy"
      },
      {
        "t": "p",
        "x": "Donations and tips are non-refundable. Once you have completed your checkout payment, we cannot cancel or refund your donation or tips."
      },
      {
        "t": "h3",
        "x": "Locked Messages Refund Policy"
      },
      {
        "t": "p",
        "x": "Locked messages are non-refundable unless statutory rights apply. Once you have completed your checkout payment, we cannot cancel or refund your locked message. If you have issues accessing the locked message after payment, please reach out to us via our [contact page](/contact/). We’ll be happy to troubleshoot the problem and find a resolution for you."
      },
      {
        "t": "h2",
        "x": "EU, EEA, and UK Right of Withdrawal"
      },
      {
        "t": "p",
        "x": "EU, EEA, and UK consumers may have a statutory right to withdraw from orders of eligible physical goods within 14 days of delivery (or delivery of the last item, where an order is delivered separately), and from new memberships within 14 days of purchase, without giving a reason. Similar rights may apply to digital goods. Items made to your specifications or clearly personalized are excluded, and so are digital goods once you start downloading or accessing them, if you agreed to immediate access and acknowledged losing this right."
      },
      {
        "t": "p",
        "x": "To withdraw, message us through our [contact page](/contact/) and choose “Right of Withdrawal” where available (the “Withdraw from contract” button on your order page takes you there). Then return the items to the address we provide within 14 days, at your own cost."
      },
      {
        "t": "p",
        "x": "We’ll refund the price and standard delivery cost within 14 days of withdrawal, but may wait for the items or proof of return and deduct any loss in value from handling beyond what you could do in a store."
      },
      {
        "t": "h2",
        "x": "Accepted Payment Methods"
      },
      {
        "t": "p",
        "x": "We accept payments via credit/debit cards, PayPal, Google Pay, Apple Pay, and depending on your location, we may also accept Klarna/Afterpay and local payment methods, if this shop offers them."
      },
      {
        "t": "h2",
        "x": "International Orders"
      },
      {
        "t": "p",
        "x": "International orders may be subject to import taxes, duties, and other customs charges. If your order includes any international shipments, you’ll see either a pre-collected duty amount or a notice about potential import fees at checkout, depending on your location and the items ordered. You are responsible for any applicable import duties or fees, whether collected at checkout or upon delivery. For more information regarding your country’s customs policies, please contact your local customs office."
      },
      {
        "t": "h2",
        "x": "Merchant of record"
      },
      {
        "t": "p",
        "x": "Orders are handled by our Merchant of Record and merchandising partner, [Fourthwall.com](https://fourthwall.com), which handles order-related inquiries and returns. Your purchase is governed by Fourthwall’s [Merchandise Terms of Service](https://fourthwall.com/legal/merchandise-terms-of-service) and [Merchandise Privacy Policy](https://fourthwall.com/legal/merchandise-privacy-policy)."
      }
    ]
  }
};
