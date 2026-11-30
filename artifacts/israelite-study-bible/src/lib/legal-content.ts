export const legalContact = "fringedripco@gmail.com";
export const legalOperator = "Darius Key";
export const legalUpdated = "November 30, 2026";

export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type LegalDocument = {
  title: string;
  description: string;
  sections: LegalSection[];
};

export const legalDocuments: Record<"privacy" | "terms", LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    description: "How Israelite Study Bible handles information when you read, study, create, and share.",
    sections: [
      {
        id: "operator",
        title: "1. Who operates the app",
        paragraphs: [
          `Israelite Study Bible (ISB) is operated by ${legalOperator}, an individual based in Texas, United States. In this policy, “we,” “us,” and “our” refer to the operator. This policy covers the ISB app and website, not independent services linked from them.`,
          `For privacy questions or requests, email ${legalContact}.`,
        ],
      },
      {
        id: "information",
        title: "2. Information we handle",
        paragraphs: [
          "The information processed depends on the features you use. Reading available public material does not require posting to the community.",
          "Study notes, reading history, questions, and shared material may reveal religious beliefs or other sensitive information. Avoid submitting information you do not want processed for the feature you choose.",
        ],
        bullets: [
          "Account information: your sign-in identifier, email address, name, profile image, profile changes, and account access level.",
          "Study activity: saved notes, highlights, bookmarks, study sessions, progress, daily check-ins, custom feast settings, and preferences.",
          "AI and media content: questions, conversation history, prompts, uploaded images, audio or video, source links, transcripts, and generated results.",
          "Community activity: posts, comments, reactions, reports, and material you choose to share.",
          "Device and usage information: session information, requested pages, diagnostic logs, IP addresses used in requests, and approximate location derived from IP addresses.",
          "Optional notification and location information: browser push endpoints and subscription keys, timezone, reminder settings, and location information used for local-time or sunset features.",
          "Purchase-related information: information necessary to recognize premium access and handle purchase support. The payment provider or app store handling a purchase processes its payment details.",
        ],
      },
      {
        id: "uses",
        title: "3. Why we use information",
        paragraphs: [
          "We use information to operate the app, authenticate accounts, save and display study activity, personalize AI assistance using relevant conversations, process requested media, provide premium access, send enabled notifications, moderate community content, troubleshoot errors, prevent abuse, and respond to requests or legal obligations.",
          "We also use page-usage and approximate-location information to understand how features are used. Local study reminders use timezone information; sunset-related features may use location information.",
        ],
      },
      {
        id: "providers",
        title: "4. Service providers and external content",
        paragraphs: [
          "Information is shared with providers as needed for the features you use. These providers have their own privacy policies and may process data outside your state or country.",
        ],
        bullets: [
          "Clerk: ISB sign-in, account verification, and authentication sessions. Hosting and managed AI infrastructure are provided through our application-hosting provider.",
          "OpenAI: AI study responses, translation or analysis, transcription, speech, and media generation. Requests can include your submitted content and relevant prior conversation context. Provider retention and processing are subject to its applicable terms and policies.",
          "Database and file-storage infrastructure: storage of account records, study data, uploaded files, and generated media used by the app.",
          "ipapi.co: IP-based approximate-location lookup for app usage statistics.",
          "Browser and device push providers: delivery of enabled notifications using push subscription information.",
          "Apple and RevenueCat: the iOS purchase integration uses Apple for billing and RevenueCat for purchase verification, restoration, and Premium entitlements. RevenueCat receives a pseudonymous app-account identifier and purchase/subscription information; its SDK may also process device and connection information needed to operate the service. ISB does not receive your full payment-card details. Review the provider’s terms and privacy policy before paying.",
          "External media, maps, radio, reference sources, and product lookups: loading third-party resources may reveal your IP address and browser information; requested links or search inputs may be sent to the relevant service. Food-product barcode lookups use Open Food Facts.",
        ],
      },
      {
        id: "sharing",
        title: "5. Public sharing and other disclosures",
        paragraphs: [
          "Community posts, comments, profile attribution, and media you choose to publish can be visible to other users. Others may copy or redistribute public material; removing your account cannot remove copies independently made by others.",
          "We may disclose information where reasonably necessary to comply with law, respond to valid legal requests, protect safety and rights, or investigate abuse. This policy does not authorize selling your personal information or sharing it for cross-context behavioral advertising.",
        ],
      },
      {
        id: "device-storage",
        title: "6. Cookies and offline device storage",
        paragraphs: [
          "The website uses session cookies for sign-in and browser storage for settings, cached resources, and offline Bible or reference downloads. Installed PWAs use a service worker and may store downloaded content in browser databases or caches. The native iOS app stores its opaque app-session handle in the device Keychain, without iCloud synchronization; identity-provider tokens remain on the server.",
          "You can manage cookies, site data, notification permission, and location permission in your browser or device settings. Blocking essential cookies may prevent sign-in. Clearing site data may remove offline downloads and saved device settings.",
          "Signing out or deleting an app account does not necessarily erase separately downloaded files, screenshots, exported material, or public offline Bible resources. Remove those copies from your device if needed.",
        ],
      },
      {
        id: "retention",
        title: "7. Storage, retention, and security",
        paragraphs: [
          "We keep account and study information while needed to provide the service and for legitimate operational, security, dispute-resolution, or legal purposes. Retention can differ between active records, technical logs, backups, and external providers.",
          "We use access controls and other safeguards, but no internet service or storage system can be guaranteed completely secure. Do not upload passwords, financial credentials, or material you are not authorized to provide.",
          "After an account-deletion request succeeds, the app removes associated account records and revokes app sessions. Uploaded and generated file removal may continue separately and can require retries. Active processing may need to finish before a deletion request can proceed. We do not promise immediate removal from every storage system, provider backup, or independently made copy.",
        ],
      },
      {
        id: "choices",
        title: "8. Your choices and requests",
        paragraphs: [
          "You can edit available profile fields, manage supported study records, change notification permissions, and manage offline downloads through the app or device settings. Eligible non-admin accounts can request permanent account deletion through Edit Profile. Administrators or anyone unable to use that option should contact us.",
          `You may request access, correction, a copy, deletion, or other applicable privacy rights by emailing ${legalContact}. An automatic export tool is not currently promised. We may need to verify your identity before acting, and legal exceptions may apply. Do not email passwords or payment-card details.`,
          "Deleting an ISB account also queues removal of its Clerk sign-in identity. It does not delete independent social-provider accounts, independently cancel a paid subscription, or erase providers’ independently retained records. Manage subscription cancellation with the provider identified in your purchase receipt.",
        ],
      },
      {
        id: "children",
        title: "9. Children and younger users",
        paragraphs: [
          "ISB is intended for users age 13 and older. If you are under the age of legal majority where you live, use the app with a parent or guardian’s permission. We do not knowingly seek personal information from children under 13. Contact us if you believe a child under 13 has provided personal information so we can investigate and take appropriate action.",
        ],
      },
      {
        id: "regional-rights",
        title: "10. Regional rights",
        paragraphs: [
          "Depending on where you live and whether a law applies to the operator, you may have rights to access, correct, delete, or obtain a copy of personal data, appeal a request decision, or object to or restrict certain processing. These may include rights under applicable Texas, other U.S. state, or international privacy laws. Contact us to submit a request or appeal; you may also have a right to contact your local regulator.",
          "We do not claim that this policy alone establishes compliance with every jurisdiction’s requirements. Mandatory privacy rights remain in effect.",
        ],
      },
      {
        id: "updates",
        title: "11. Changes and contact",
        paragraphs: [
          `We will update the date shown on this page when this policy changes. Material changes will be highlighted in the app or communicated through an available account contact method as appropriate. Questions and requests can be sent to ${legalContact}.`,
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    description: "The terms for using Israelite Study Bible and its study, community, AI, and media features.",
    sections: [
      {
        id: "agreement",
        title: "1. Your agreement with the operator",
        paragraphs: [
          `These terms apply to Israelite Study Bible (ISB), operated by ${legalOperator}, an individual based in Texas, United States. By accessing or using ISB, you agree to these terms to the extent permitted by applicable law. If you do not agree, do not use the service. The Privacy Policy explains how information is handled.`,
          "You must be at least 13 years old. If you are under the age of legal majority where you live, a parent or legal guardian must permit your use and agree to these terms on your behalf.",
        ],
      },
      {
        id: "service",
        title: "2. What the service provides",
        paragraphs: [
          "ISB provides Bible reading, concordance and lexicon resources, study tools, progress tracking, reminders, community features, AI assistance, and media tools. Some features require an account, internet access, permission from your device, or premium access.",
          "Sources, translations, interpretations, and reference material may differ or contain errors. The service is for religious study and general information, not medical, legal, financial, or other professional advice. It is not an emergency service.",
        ],
      },
      {
        id: "accounts",
        title: "3. Accounts and security",
        paragraphs: [
          "Provide accurate account information and protect access to your sign-in provider and device. You are responsible for activity you authorize through your account. Notify us if you suspect unauthorized access.",
          "Sign-in and third-party services remain subject to their own terms. Do not impersonate another person, misrepresent authorization, or attempt to access another user’s account or private content.",
        ],
      },
      {
        id: "acceptable-use",
        title: "4. Acceptable use and community conduct",
        paragraphs: ["Use ISB lawfully and respectfully. You must not:"],
        bullets: [
          "Upload or share unlawful, exploitative, threatening, harassing, hateful, fraudulent, or privacy-invasive material.",
          "Provide content you lack permission to use, infringe intellectual-property rights, or use media tools to mislead people about someone’s identity or actions.",
          "Upload malware, compromise security, evade access restrictions, abuse generation tools, or disrupt service for others.",
          "Collect other users’ personal information without permission, send spam, or use automated access in a way that bypasses limits or materially burdens the service.",
          "Misrepresent AI-generated output as verified evidence, authoritative scripture, or a real recording of a person without appropriate disclosure and permission.",
        ],
      },
      {
        id: "content",
        title: "5. Your content and public sharing",
        paragraphs: [
          "You retain any rights you have in your notes, posts, uploads, and other submitted content. You grant the operator a limited, non-exclusive license to host, store, process, reproduce, and display that content as necessary to provide the features you request, operate and secure the service, and meet legal obligations.",
          "Publishing content to the community authorizes its display and distribution through that feature. This does not transfer ownership of your content to us. You are responsible for obtaining necessary rights, permissions, and consents, including for people depicted in uploads.",
          "We may review, restrict, or remove content and suspend accounts for violations, safety, legal obligations, or service integrity. Moderation is not a promise that all content has been reviewed. Report concerns to the contact email below.",
        ],
      },
      {
        id: "ai",
        title: "6. AI and generated media",
        paragraphs: [
          "AI responses, translations, transcriptions, voices, images, and videos may be inaccurate, incomplete, biased, or unsuitable. Review and verify output before relying on or sharing it. Outputs may resemble other outputs and are not guaranteed to be unique, copyrightable, or free of third-party rights.",
          "You authorize the processing necessary to perform your requested AI or media task, including sending relevant content and conversation context to service providers as described in the Privacy Policy. Do not submit confidential information or content you lack permission to process.",
        ],
      },
      {
        id: "payments",
        title: "7. Premium access and in-app purchases",
        paragraphs: [
          "ISB may offer paid premium features through in-app purchases. The purchase screen and receipt must identify the price, currency, applicable taxes, whether the purchase is one-time or recurring, the billing period, and any trial or renewal conditions. Review those disclosures before authorizing payment. These terms do not authorize an undisclosed charge.",
          "The iOS Premium offer is an annual auto-renewable subscription. The localized price is shown by Apple before you confirm. Payment is charged through your Apple account, and the subscription automatically renews unless canceled under the conditions disclosed by Apple. Manage or cancel through Apple’s subscription settings before the next renewal date. Uninstalling the app or deleting an ISB account does not cancel the subscription. Restore Purchases uses Apple and RevenueCat to associate an eligible purchase with the signed-in ISB account; sign in to the correct ISB account first.",
          `Refund requests are subject to applicable law, the purchase disclosures, and any applicable payment-provider or app-store rules. For purchases billed by a store, use that store’s refund process; otherwise contact ${legalContact} with purchase details, but never a full card number. Mandatory consumer refund and cancellation rights are not waived.`,
          "Changes to recurring prices or renewal terms will be disclosed as required by applicable law and the purchase platform. If the purchase flow does not provide the required billing details, do not complete the purchase and contact us.",
        ],
      },
      {
        id: "intellectual-property",
        title: "8. App and reference-material rights",
        paragraphs: [
          "The app’s original software, branding, design, and original materials remain the property of their respective owners. Your permitted use does not transfer ownership or authorize resale of the service.",
          "Bible editions, dictionaries, lexicons, images, audio, and other third-party resources may have separate public-domain status, attribution requirements, or licenses. Follow the source and license notices supplied with those resources. These terms do not override open-source licenses or grant rights the operator does not hold.",
        ],
      },
      {
        id: "availability",
        title: "9. Availability, offline access, and notifications",
        paragraphs: [
          "Features can change, be limited, or become unavailable because of maintenance, provider limits, connectivity, or device restrictions. We do not promise uninterrupted access, error-free operation, or indefinite storage. This does not remove mandatory rights relating to paid services.",
          "Offline access depends on what was successfully downloaded and retained by your device. AI, syncing, media generation, sign-in, and other server features may require internet access. Reminders and push delivery depend on permission, device behavior, and connectivity and are not guaranteed to arrive at a particular time.",
        ],
      },
      {
        id: "termination",
        title: "10. Ending use and account deletion",
        paragraphs: [
          "You may stop using ISB at any time and use the available Edit Profile account-deletion control or contact us for help. Account deletion is permanent and removes associated app records and access. Processing already in progress may need to finish first; file cleanup may continue separately with retries. The Privacy Policy explains retention limits and external copies.",
          "We may suspend or end access where reasonably necessary for violations, misuse, legal compliance, or service safety. Where practicable and appropriate, we will provide notice. Ending app access does not itself cancel a subscription with a payment provider or delete your external sign-in account.",
        ],
      },
      {
        id: "disclaimers",
        title: "11. Disclaimers and liability",
        paragraphs: [
          "To the extent permitted by law, the service is provided “as is” and “as available,” without implied warranties of merchantability, fitness for a particular purpose, or non-infringement. No statement here excludes a warranty or remedy that cannot lawfully be excluded.",
          "To the extent permitted by law, the operator is not liable for indirect, incidental, special, consequential, or punitive damages arising from use of the service. The operator’s aggregate liability for claims relating to the service is limited to the greater of US $100 or the amount you paid the operator for the service during the 12 months before the event giving rise to the claim.",
          "These limits do not apply to fraud, willful misconduct, liability that cannot legally be limited, or mandatory consumer rights. Some jurisdictions do not allow certain limitations, so some provisions may not apply to you.",
        ],
      },
      {
        id: "law",
        title: "12. Governing law and disputes",
        paragraphs: [
          `Texas law governs these terms, except where applicable federal law or mandatory protections in your place of residence require otherwise. Contact ${legalContact} first to try to resolve a concern informally.`,
          "Subject to any mandatory right to bring a claim elsewhere, disputes may be brought before a court with jurisdiction in Texas, United States. These terms do not impose mandatory arbitration or waive class-action rights.",
        ],
      },
      {
        id: "changes",
        title: "13. Changes and contact",
        paragraphs: [
          `We will update the date shown on this page when these terms change and provide notice of material changes through the app or an available account contact method as appropriate. Where required, changes will take effect only after the legally required notice or consent. Questions about these terms, purchases, copyright, or your account can be sent to ${legalContact}.`,
        ],
      },
    ],
  },
};
