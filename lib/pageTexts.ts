import { cf, type ContentField, type LandingSectionContent } from "./landingContent";

/*
 * Every fixed text of the website that has no other place in the admin, as "… – Texts" sections
 * (admin → Website → page → section "… – Texts"). Each field's value is the text the website shows
 * today, so nothing changes until an admin edits it; an empty field keeps the built-in text.
 *
 * KEEP THIS FILE THE SAME in moksha_clone_voyage/lib/pageTexts.ts and moksha-admin-v1/lib/pageTexts.ts.
 */

type Row = [key: string, label: string, value: string, kind?: ContentField["kind"]];

const texts = (key: string, name: string, groups: Record<string, Row[]>): LandingSectionContent => ({
  key,
  name,
  enabled: true,
  fieldsOnly: true,
  textsOnly: true,
  fields: Object.entries(groups).flatMap(([group, rows]) =>
    rows.map(([fieldKey, label, value, kind]): ContentField =>
      cf(group, fieldKey, label, value, kind ? { kind } : value.includes("\n") || value.length > 90 ? { kind: "textarea" } : {}),
    ),
  ),
});

/** Text sections of each page (keys as in the admin's page list / the website's WebsitePageKey). */
export const PAGE_TEXT_SECTIONS: Record<string, LandingSectionContent[]> = {
  "landing": [
    texts("sewa-stories-texts", "Sewa Stories – Texts", {
      "Story cards": [
        ["badge", "Badge on each photo", "Verified Case"],
        ["completed", "Line at the bottom of each card", "Sewa Completed"],
      ],
      "Below the cards": [
        ["quote", "Sentence under the cards", "Every life deserves dignity. Every story deserves respect."],
      ],
    }),
    texts("support-in-action-texts", "Your Support In Action – Texts", {
      "Line under the cards": [
        ["note", "Sentence", "Every contribution strengthens Moksha Sewa's ability to support verified humanitarian cases,"],
        ["noteHighlight", "Highlighted end of the sentence", "subject to need and availability."],
      ],
    }),
    texts("trust-transparency-texts", "Trust & Transparency – Texts", {
      "Heading": [
        ["brand", "Name next to the logo", "MOKSHA SEWA"],
        ["tagline", "Line under the title (new line = line break on desktop)", "A humane, accountable and transparent initiative\nfor dignified last rites support."],
      ],
      "Values band": [
        ["valuesHeading", "Heading of the values band", "Our Guiding Values"],
      ],
    }),
    texts("side-buttons-texts", "Side Buttons (all pages) – Texts", {
      "Call button": [
        ["callLabel", "Button text", "Call Us 24/7"],
        ["callNumber", "Phone number", "+91 92201 47229"],
      ],
      "WhatsApp button": [
        ["whatsappLabel", "Button text (the number is in Settings → WhatsApp Number)", "WhatsApp"],
        ["whatsappMessage", "Message filled in when WhatsApp opens", "Namaste, I would like to know more about Moksha Sewa's services. Please guide me."],
      ],
      "Social links": [
        ["facebookUrl", "Facebook link", "https://www.facebook.com/mokshasewa/"],
        ["instagramUrl", "Instagram link", "https://www.instagram.com/mokshasewa/"],
        ["linkedinUrl", "LinkedIn link", "https://www.linkedin.com/company/moksha-sewaorg/"],
        ["youtubeUrl", "YouTube link", "https://www.youtube.com/@Mokshasewa"],
      ],
    }),
  ],
  "about": [
    texts("about-services-texts", "Moksha Services – Texts", {
      "Heading above the steps": [
        ["howWeServe", "Heading", "HOW WE SERVE"],
      ],
    }),
    texts("about-our-story-texts", "Our Story – Texts", {
      "Founder signature": [
        ["founderName", "Name (shown after a dash)", "Vijay Sharma"],
        ["founderRole", "Role", "Founder, Moksha Sewa"],
      ],
    }),
    texts("about-support-mission-texts", "Support The Mission – Texts", {
      "Disclosure box": [
        ["disclosureTitle", "Heading of the box (its text is the section's Legal Notice)", "Donation Disclosure"],
      ],
    }),
    texts("about-join-sewa-texts", "Be Part Of The Sewa – Texts", {
      "Top label": [
        ["joinLabel", "Small label above the eyebrow", "JOIN"],
      ],
      "Right side of the bottom band": [
        ["sideLine1", "First line", "Be Part of the Sewa."],
        ["sideLine2", "Second line (gold)", "Be the change."],
      ],
    }),
  ],
  "volunteer": [
    texts("volunteer-landing-texts", "Volunteer Page (/volunteer/register) – Texts", {
      "Hero": [
        ["hero.eyebrow", "Small heading", "Volunteer with Moksha Sewa"],
        ["hero.title", "Title (new line = line break)", "Give your time.\nHelp someone say goodbye."],
        ["hero.text", "Paragraph", "Help arrange dignified last rites for those who have no one to do so, and stand beside families facing loss and financial hardship."],
        ["hero.button1", "Button 1 (opens the form)", "Become a Moksha Sewa Volunteer"],
        ["hero.button2", "Button 2 (jumps to the roles)", "Explore Sewa Roles"],
        ["hero.note", "Line under the buttons", "Our team will guide you through every step after you apply."],
        ["hero.image", "Photo", "/volunteer-sewa/hero-volunteer-comfort.webp", "image"],
        ["hero.imageAlt", "Photo description (for screen readers)", "Moksha Sewa volunteer holding the hands of an elderly woman and listening to her"],
      ],
      "About Moksha Sewa": [
        ["about.eyebrow", "Small heading", "About Moksha Sewa"],
        ["about.title", "Title (new line = line break on larger screens)", "Every farewell\ndeserves dignity."],
        ["about.text", "Paragraph", "At a time of loss, no one should have to face the arrangements alone. Moksha Sewa is a humanitarian initiative of Namo Gange Trust that helps people receive dignified last rites."],
        ["about.subTitle", "Second heading", "What the support can include"],
        ["about.subText", "Second paragraph", "Depending on the circumstances, our team helps coordinate transport, cremation, essential ritual materials and guidance on related rites."],
      ],
      "Who we support": [
        ["who.title", "Box heading", "Who we support"],
        ["who.1.title", "Row 1 – title", "Unclaimed cases"],
        ["who.1.text", "Row 1 – text", "We work with the relevant authorities to help arrange respectful last rites."],
        ["who.2.title", "Row 2 – title", "People without support"],
        ["who.2.text", "Row 2 – text", "We help make the arrangements when no one is available to take responsibility."],
        ["who.3.title", "Row 3 – title", "Families facing financial hardship"],
        ["who.3.text", "Row 3 – text", "We help with essential arrangements when the cost is beyond a family’s means."],
      ],
      "Dark band": [
        ["connect.title", "Band heading", "How we connect you to sewa"],
        ["connect.1.title", "Part 1 – title", "You apply"],
        ["connect.1.text", "Part 1 – text", "Share your city, sewa interests and availability through the volunteer form."],
        ["connect.2.title", "Part 2 – title", "Moksha Sewa"],
        ["connect.2.text", "Part 2 – text", "Handles registration, orientation and volunteer coordination."],
      ],
      "Chairman's message": [
        ["chair.eyebrow", "Small heading", "Chairman’s message"],
        ["chair.title", "Title", "Let your sewa be a prayer."],
        ["chair.greeting", "Greeting", "Namo Gange Namaskar."],
        ["chair.message", "Message (empty line = new paragraph)", "For me, sewa is a form of prayer. We may not know the name or story of a person for whom no one comes forward, but we can still honour their life with a dignified farewell. When a family is grieving, helping with even one practical arrangement can ease a burden they should not have to carry alone.\n\nThrough Moksha Sewa, I invite you to offer some of your time in your own community. You may help a family understand what needs to be done, coordinate with our team, or listen to someone who calls for help. If you are new to this work, our team will guide you.\n\nWhatever time you can give, offer it with humility and compassion. To stand beside someone in a difficult moment is itself an act of prayer."],
        ["chair.name", "Name", "Vijay Sharma"],
        ["chair.role", "Role", "Chairman, Namo Gange Trust"],
        ["chair.image", "Photo", "/volunteer-sewa/chairman-vijay-sharma.webp", "image"],
        ["chair.imageAlt", "Photo description (for screen readers)", "Vijay Sharma, Chairman, Namo Gange Trust"],
      ],
      "Sewa roles": [
        ["roles.eyebrow", "Small heading", "Volunteer with Moksha Sewa"],
        ["roles.title", "Left title", "Why volunteer locally?"],
        ["roles.lead", "Left bold line", "Serve in your own city, district or neighbourhood."],
        ["roles.text", "Left paragraph", "When a family cannot afford last rites, or when someone dies with no one to claim them, you can help Moksha Sewa respond with dignity. Your presence in your local area helps ensure that timely support reaches grieving families and forgotten individuals without delay, from sharing verified cases with our coordinators to assisting with local logistics, transport, or cremation arrangements—every small act of sewa brings comfort, respect, and peace during life’s most difficult hour."],
        ["roles.doTitle", "Right title", "What will you do?"],
        ["do.1.title", "Role 1 – title", "Connect families to support"],
        ["do.1.text", "Role 1 – text", "Refer families who need help with last rites to the Moksha Sewa team."],
        ["do.2.title", "Role 2 – title", "Help with local arrangements"],
        ["do.2.text", "Role 2 – text", "Support transport, cremation supplies or on-site coordination as assigned by the team."],
        ["do.3.title", "Role 3 – title", "Support dignified last rites"],
        ["do.3.text", "Role 3 – text", "Flag cases involving unclaimed bodies so Moksha Sewa can coordinate with the relevant authorities."],
        ["roles.footer", "Gold line at the bottom", "You serve locally. Moksha Sewa guides you and coordinates the response."],
      ],
      "How to join": [
        ["join.image", "Photo", "/volunteer-sewa/how-to-join-guidance.webp", "image"],
        ["join.imageAlt", "Photo description (for screen readers)", "A Moksha Sewa coordinator guiding two new volunteers through their notes"],
        ["join.eyebrow", "Small heading", "Volunteer with Moksha Sewa"],
        ["join.title", "Title", "How to join Moksha Sewa"],
        ["join.text", "Paragraph", "Tell us where you’d like to serve and when you’re available. Our team will guide you through the next steps."],
        ["step.1.title", "Step 1 – title", "Apply"],
        ["step.1.text", "Step 1 – text", "Complete the volunteer form with your contact details, city or PIN code, preferred roles and availability."],
        ["step.2.title", "Step 2 – title", "Team review"],
        ["step.2.text", "Step 2 – text", "We’ll get in touch to discuss your interests, availability and suitable roles."],
        ["step.3.title", "Step 3 – title", "Orientation"],
        ["step.3.text", "Step 3 – text", "Learn what your role involves, how to support families respectfully and whom to contact for guidance."],
        ["step.4.title", "Step 4 – title", "Start your sewa"],
        ["step.4.text", "Step 4 – text", "Begin when a suitable assignment is available. The team will coordinate your first steps."],
        ["join.button", "Button", "Become a Moksha Sewa Volunteer"],
        ["join.note", "Line under the button", "Every application is reviewed by the Moksha Sewa team."],
      ],
      "FAQs": [
        ["faq.eyebrow", "Small heading", "Before you apply"],
        ["faq.title", "Title", "Volunteer FAQs"],
        ["faq.text", "Line under the title", "Find answers to common questions about volunteering with Moksha Sewa."],
        ["faq.1.q", "Question 1", "Who can apply?"],
        ["faq.1.a", "Answer 1", "Anyone aged 18 or above who wants to support grieving families and dignified last rites in their own city, district or neighbourhood can apply."],
        ["faq.2.q", "Question 2", "Do I need experience?"],
        ["faq.2.a", "Answer 2", "No prior experience is needed. Our team provides orientation and guidance. If you have professional skills such as counselling, coordination, legal or medical expertise, you can mention them in the form."],
        ["faq.3.q", "Question 3", "Can I serve locally?"],
        ["faq.3.a", "Answer 3", "Yes. You serve in your own city, district or neighbourhood, while Moksha Sewa guides you and coordinates the response."],
        ["faq.4.q", "Question 4", "Is fieldwork required?"],
        ["faq.4.a", "Answer 4", "No. Along with field sewa, you can choose helpline and case support, community and digital outreach or professional sewa. Select the roles that suit you."],
        ["faq.5.q", "Question 5", "How much time is needed?"],
        ["faq.5.a", "Answer 5", "Give whatever time you can. Tell us your availability (weekdays, weekends, on call or remote) and the team will keep it in mind when suggesting assignments."],
        ["faq.6.q", "Question 6", "What happens after I apply?"],
        ["faq.6.a", "Answer 6", "Our team reviews your application and contacts you to discuss your interests, availability and suitable roles, followed by verification and orientation."],
        ["faq.7.q", "Question 7", "Is orientation provided?"],
        ["faq.7.a", "Answer 7", "Yes. Orientation covers what your role involves, how to support families respectfully and whom to contact for guidance."],
        ["faq.8.q", "Question 8", "Can I choose my role?"],
        ["faq.8.a", "Answer 8", "Yes. Select your preferred role and sewa interests in the form. The team considers them when suggesting suitable assignments."],
        ["faq.9.q", "Question 9", "How do I refer a family?"],
        ["faq.9.a", "Answer 9", "Once you are a volunteer, refer the family to your coordinator. Anyone can also reach the Moksha Sewa team directly through the Contact Us page or the 24x7 helpline +91 92201 47229."],
        ["faq.10.q", "Question 10", "Who coordinates my sewa?"],
        ["faq.10.a", "Answer 10", "The Moksha Sewa team. Your coordinator guides each assignment, and you begin only after approval and orientation."],
        ["faq.image", "Photo", "/volunteer-sewa/faq-coordinator.webp", "image"],
        ["faq.imageAlt", "Photo description (for screen readers)", "A Moksha Sewa volunteer coordinator smiling at a desk"],
        ["faq.button", "Button", "Become a Volunteer"],
      ],
    }),
    texts("volunteer-form-texts", "Volunteer Form (/volunteer/apply) – Texts", {
      "Top banner": [
        ["hero.image", "Banner photo", "/volunteer-sewa/registration-family.webp", "image"],
        ["hero.imageAlt", "Banner photo description (for screen readers)", "A Moksha Sewa coordinator going through a form with a family"],
        ["hero.eyebrow", "Small heading", "Volunteer registration"],
        ["hero.title", "Title (new line = line break)", "Give your time.\nStand beside a family."],
        ["hero.text", "Paragraph", "Volunteer with Moksha Sewa to support grieving families and help ensure a dignified farewell for those without support."],
        ["hero.button", "Button", "Start Registration"],
        ["brandLine", "Line “Moksha Sewa · …” (banner and form heading)", "Moksha Sewa · A Namo Gange Trust initiative"],
        ["form.eyebrow", "Form – small heading", "Volunteer with Moksha Sewa"],
        ["form.title", "Form – title", "Volunteer Registration"],
      ],
      "01 Personal details": [
        ["s1.title", "Step heading", "Personal Details"],
        ["firstName", "First name – label", "First name"],
        ["firstName.ph", "First name – placeholder", "Enter first name"],
        ["lastName", "Last name – label", "Last name"],
        ["lastName.ph", "Last name – placeholder", "Enter last name"],
        ["mobile", "Mobile – label", "Mobile number"],
        ["mobile.ph", "Mobile – placeholder", "10-digit mobile number"],
        ["email", "Email – label", "Email"],
        ["email.ph", "Email – placeholder", "Enter your email address"],
        ["whatsapp", "WhatsApp – label", "WhatsApp number"],
        ["whatsapp.ph", "WhatsApp – placeholder", "If different from mobile"],
        ["dob", "Date of birth – label", "Date of birth"],
        ["gender", "Gender – label", "Gender"],
        ["gender.ph", "Gender – first option", "Select gender"],
        ["blood", "Blood group – label", "Blood group"],
        ["blood.ph", "Blood group – first option", "Select blood group"],
        ["language", "Language – label", "Preferred language"],
        ["language.ph", "Language – first option", "Select preferred language"],
        ["occupation", "Occupation – label", "Occupation / profession"],
        ["occupation.ph", "Occupation – placeholder", "e.g., Teacher, Student, Engineer"],
        ["organisation", "Organisation – label", "Organisation / institution"],
        ["organisation.ph", "Organisation – placeholder", "Where you work or study"],
        ["password", "Password – label", "Create password"],
        ["password.hint", "Password – hint", "At least 8 characters. You’ll use it to sign in as a volunteer."],
        ["password.ph", "Password – placeholder", "Create a password"],
        ["adult", "Age checkbox", "I am 18 years of age or older."],
      ],
      "02 Sewa preferences": [
        ["s2.title", "Step heading", "Sewa Preferences"],
        ["pin", "PIN code – label", "PIN code"],
        ["pin.ph", "PIN code – placeholder", "6-digit PIN code"],
        ["pin.looking", "PIN code – while looking up", "Looking up area…"],
        ["pin.found", "PIN code – found (before the place)", "Found:"],
        ["pin.notFound", "PIN code – not found", "Not found — enter manually."],
        ["state", "State – label", "State / UT"],
        ["state.ph", "State – first option", "Select state / UT"],
        ["district", "District – label", "District"],
        ["district.ph", "District – placeholder", "Enter district"],
        ["town", "City / town – label", "City / town / village"],
        ["locality", "Locality – label", "Locality"],
        ["locality.ph", "Locality – placeholder", "House / street / area"],
        ["interests", "Sewa interests – heading", "Sewa interests"],
        ["interests.note", "Sewa interests – note", "(select one or more)"],
        ["availability", "Availability – heading", "Availability"],
        ["availability.note", "Availability – note", "(at least one)"],
        ["availability.error", "Availability – message when none is chosen", "Please select at least one availability option."],
        ["time", "Preferred time – heading", "Preferred time"],
        ["optional", "Word “(optional)” after headings", "(optional)"],
        ["schedule", "Schedule – label", "Preferred schedule"],
        ["schedule.ph", "Schedule – first option", "Select schedule"],
        ["role", "Role – label", "Preferred role"],
        ["role.ph", "Role – first option", "Select preferred role"],
        ["hours", "Days / hours – label", "Preferred days / hours"],
        ["hours.ph", "Days / hours – placeholder", "e.g., Mon–Fri, 10 AM–4 PM"],
        ["skillsText", "Skills / experience – label", "Skills / experience"],
        ["skillsText.hint", "Skills / experience – note", "Required for Professional Sewa"],
        ["skillsText.ph", "Skills / experience – placeholder", "e.g., counselling, legal"],
        ["motivation", "Why volunteer – label", "Why would you like to volunteer?"],
        ["motivation.ph", "Why volunteer – placeholder", "Share what motivates you to offer sewa"],
        ["skills", "Skills you can offer – heading", "Skills you can offer"],
        ["yn.1", "Yes/No question 1", "Available for emergency / on-call sewa?"],
        ["yn.2", "Yes/No question 2", "Can participate in field cases?"],
        ["yn.3", "Yes/No question 3", "Own vehicle available?"],
        ["yn.4", "Yes/No question 4", "Volunteered with an NGO before?"],
        ["prevOrg", "Previous organisation – label", "Previous organisation & role"],
        ["prevOrg.ph", "Previous organisation – placeholder", "e.g., Red Cross — Field volunteer"],
      ],
      "03 Review & consent": [
        ["s3.title", "Step heading", "Review & Consent"],
        ["emergency", "Emergency contact – heading", "Emergency contact"],
        ["ecName", "Contact person – label", "Contact person"],
        ["ecName.ph", "Contact person – placeholder", "Full name"],
        ["ecRelation", "Relationship – label", "Relationship"],
        ["ecRelation.ph", "Relationship – placeholder", "e.g., Father, Spouse"],
        ["ecPhone", "Emergency mobile – label", "Emergency mobile"],
        ["ecPhone.ph", "Emergency mobile – placeholder", "10-digit mobile"],
        ["identity", "Identity verification – heading", "Identity verification"],
        ["idType", "ID proof type – label", "ID proof type"],
        ["idType.ph", "ID proof type – first option", "Select ID proof"],
        ["idNumber", "ID number – label", "ID proof number"],
        ["idNumber.ph", "ID number – placeholder", "Enter ID number"],
        ["photo", "Photograph – label", "Upload photograph"],
        ["photo.hint", "Photograph – note", "JPG, PNG or WebP · max 10MB"],
        ["idProof", "ID proof upload – label", "Upload ID proof (Aadhaar / PAN)"],
        ["idProof.hint", "ID proof upload – note", "JPG, PNG, WebP or PDF · max 10MB"],
        ["idProof.scanning", "ID proof – while scanning", "Scanning ID proof…"],
        ["idProof.detected", "ID proof – detected (before the result)", "Detected:"],
        ["declaration", "Declaration – heading", "Declaration"],
        ["conduct.link", "Code of Conduct link", "Read the Code of Conduct."],
        ["conduct.text", "Text after the link", "Understand the expected conduct, values and responsibilities for all Moksha Sewa volunteers."],
        ["agree.details", "Checkbox 1", "I confirm that the details I have provided are accurate and complete."],
        ["agree.conduct", "Checkbox 2", "I have read and agree to follow the Code of Conduct."],
        ["agree.data", "Checkbox 3", "I consent to Moksha Sewa (A Namo Gange Trust initiative) using my information for application processing and related volunteer activities."],
        ["submitting", "Button while sending", "Submitting…"],
        ["submit", "Submit button", "Submit Application"],
        ["safe", "Line under the button", "Your information is safe and secure with us."],
      ],
      "Right column": [
        ["side.image", "Photo", "/volunteer-sewa/registration-family.webp", "image"],
        ["side.imageAlt", "Photo description (for screen readers)", "Moksha Sewa coordinator explaining the volunteer process to a family"],
        ["next.title", "“What happens next?” heading", "What happens next?"],
        ["next.1", "Next step 1", "Application review"],
        ["next.2", "Next step 2", "Verification & orientation"],
        ["next.3", "Next step 3", "Sewa assignment"],
        ["before.title", "Note heading", "Before you apply"],
        ["before.text", "Note text", "Keep your basic details, location information, ID proof and a photograph handy to complete the registration in one go."],
        ["commit.title", "Commitment box heading", "Your Commitment as a Volunteer"],
        ["commit.1", "Commitment 1", "Treat families with dignity"],
        ["commit.2", "Commitment 2", "Follow your coordinator’s guidance"],
        ["commit.3", "Commitment 3", "Protect every family’s privacy"],
        ["help", "Help link", "Need help with your application?"],
        ["guide.title", "Guidelines heading", "Volunteer Guidelines"],
        ["guide.1", "Guideline 1", "Begin only after approval and orientation."],
        ["guide.2", "Guideline 2", "Refer unclaimed cases to your coordinator."],
        ["guide.3", "Guideline 3", "Do not accept fees or donations directly."],
        ["guide.4", "Guideline 4", "Ask before taking or sharing photos."],
        ["guide.link", "Guidelines link", "Read the full Code of Conduct"],
        ["footerLine", "Line at the bottom of the page", "Volunteer registration by Moksha Sewa · A Namo Gange Trust initiative"],
      ],
      "Code of Conduct pop-up": [
        ["modal.title", "Heading", "Volunteer Code of Conduct"],
        ["modal.text", "Line under the heading", "Please review and agree to continue your registration"],
        ["decl.title", "Declaration – heading", "Volunteer Declaration"],
        ["decl.1", "Declaration – line 1", "I have read and understood the Moksha Sewa Volunteer Code of Conduct."],
        ["decl.2", "Declaration – line 2", "I agree to follow its standards of dignity, privacy, safety, responsible representation and authorised Sewa."],
        ["decl.3", "Declaration – line 3", "I understand that registration does not automatically authorise field deployment and that violation of this Code may result in restriction, suspension or termination of my volunteer participation."],
        ["decl.agree1", "Agree checkbox – first line", "I Agree to the Volunteer"],
        ["decl.agree2", "Agree checkbox – second line", "Code of Conduct"],
        ["decl.safe", "Line under the button", "Your information is safe with us."],
        ["decl.privacy", "Text before the privacy link", "Please read our"],
        ["decl.privacyLink", "Privacy link", "Privacy Policy"],
        ["decl.button", "Button", "Agree & Continue"],
      ],
    }),
    texts("volunteer-received-texts", "Application Received Page – Texts", {
      "Top banner": [
        ["hero.image", "Photo", "/volunteer-sewa/application-coordinator.webp", "image"],
        ["hero.imageAlt", "Photo description (for screen readers)", "A Moksha Sewa volunteer coordinator smiling at her desk"],
        ["hero.eyebrow", "Small heading", "Volunteer application"],
        ["hero.badge", "Badge next to it", "Design Preview"],
        ["hero.title", "Title", "Application received"],
        ["hero.thanks", "First words (the volunteer’s name follows)", "Thank you"],
        ["hero.text", "Rest of the sentence", "for offering your time to Moksha Sewa. Our team will review your application and contact you about the next steps."],
      ],
      "Reference & status": [
        ["ref.label", "Reference – label", "Application reference"],
        ["ref.none", "Reference – when not known", "Shared in your confirmation email"],
        ["status.label", "Status – label", "Application status"],
        ["status.value", "Status – value", "Received · Pending review"],
        ["status.note", "Note under the box", "Receiving your application does not mean you are approved to start volunteering."],
      ],
      "What happens next": [
        ["next.title", "Heading", "What happens next?"],
        ["next.1.title", "Step 1 – title", "Application review"],
        ["next.1.text", "Step 1 – text", "We review your details and sewa preferences."],
        ["next.2.title", "Step 2 – title", "Verification & orientation"],
        ["next.2.text", "Step 2 – text", "If your application progresses, our team will contact you."],
        ["next.3.title", "Step 3 – title", "Approval & sewa assignment"],
        ["next.3.text", "Step 3 – text", "Start only after approval and a coordinator’s assignment."],
      ],
      "While you wait": [
        ["wait.title", "Heading", "While you wait"],
        ["wait.1.title", "Point 1 – title", "No need to submit again."],
        ["wait.1.text", "Point 1 – text", "We’ve received your application and it’s in review."],
        ["wait.2.title", "Point 2 – title", "Keep your contact details up to date."],
        ["wait.2.text", "Point 2 – text", "We’ll use them to reach you about the next steps."],
        ["help.image", "Help card – photo", "/volunteer-sewa/registration-family.webp", "image"],
        ["help.imageAlt", "Help card – photo description", "A Moksha Sewa coordinator helping a family with their questions"],
        ["help.title", "Help card – heading", "Need help with your application?"],
        ["help.link", "Help card – link", "Contact Moksha Sewa"],
        ["back", "Button at the bottom", "Back to Volunteer Page"],
        ["brandLine", "Last line", "Moksha Sewa · A Namo Gange Trust initiative"],
      ],
    }),
  ],
  "unclaimed-body": [
    texts("unclaimed-body-texts", "Unclaimed Body Page – Texts", {
      "What is unclaimed body": [
        ["whatisunclaime.1", "Text: Important Information", "Important Information"],
        ["whatisunclaime.2", "Text: Moksha Sewa provides humanitarian assistance.", "Moksha Sewa provides humanitarian assistance."],
        ["whatisunclaime.3", "Text: It does not determine whether a body is legally “unclaime…", "It does not determine whether a body is legally “unclaimed” or replace the authority of police, hospitals, municipal bodies or other competent authorities."],
        ["whatisunclaime.4", "Text: Support proceeds only after the required verification and…", "Support proceeds only after the required verification and authorisation from the competent authority."],
        ["whatisunclaime.5", "Text: Police, hospital, municipal and legal procedures must be …", "Police, hospital, municipal and legal procedures must be completed wherever applicable."],
        ["whatisunclaime.6", "Text: Case information and documents are handled responsibly, w…", "Case information and documents are handled responsibly, with privacy and dignity."],
      ],
      "Top banner": [
        ["unclaimedbodyh.1", "Text: How The Sewa Works", "How The Sewa Works"],
        ["uhero.proof1", "Badge 1 under the banner", "Verification"],
        ["uhero.proof2", "Badge 2 under the banner", "Authorisation"],
        ["uhero.proof3", "Badge 3 under the banner", "Responsible Coordination"],
        ["uhero.proof4", "Badge 4 under the banner", "Dignified Final Journey"],
      ],
      "Process": [
        ["unclaimedbodyp.1", "Text: Cases may be referred by hospitals, competent authorities…", "Cases may be referred by hospitals, competent authorities, recognised institutions or individuals with verifiable information, depending on the circumstance."],
        ["unclaimedbodyp.2", "Text: A referral or request itself does not constitute legal au…", "A referral or request itself does not constitute legal authorisation."],
        ["unclaimedbodyp.3", "Text: Request Sewa Help", "Request Sewa Help"],
      ],
      "Final journey support": [
        ["finaljourneysu.1", "Text: Support varies by case and is subject to verification, re…", "Support varies by case and is subject to verification, required authorisation, applicable formalities, local requirements and resource availability."],
      ],
      "Dignity comes first": [
        ["dignitycomesfi.1", "Text: No deceased person or vulnerable individual should be pho…", "No deceased person or vulnerable individual should be photographed, identified or publicly presented merely for promotional purposes. Any public documentation should follow applicable law, organisational policy, privacy considerations and dignity-first standards."],
      ],
      "Organisation behind the mission": [
        ["organisationbe.1", "Text: Our Institutional Pillars", "Our Institutional Pillars"],
        ["organisationbe.2", "Text: Know Namo Gange Trust", "Know Namo Gange Trust"],
      ],
      "Request form": [
        ["unclaimedbodyr.1", "Text: If the matter is currently with a hospital, police statio…", "If the matter is currently with a hospital, police station or other competent authority, please complete the applicable official process and obtain the required authorisation before final-journey assistance can proceed."],
        ["unclaimedbodyr.2", "Text: How it works after we receive your request", "How it works after we receive your request"],
        ["unclaimedbodyr.3", "Text: Share The Details", "Share The Details"],
        ["unclaimedbodyr.4", "Placeholder: Enter case or authority reference", "Enter case or authority reference"],
        ["unclaimedbodyr.5", "Text: Brief Case Details", "Brief Case Details"],
        ["unclaimedbodyr.6", "Placeholder: Please share available case details...", "Please share available case details..."],
        ["unclaimedbodyr.7", "Text: Supporting Document Upload", "Supporting Document Upload"],
        ["unclaimedbodyr.8", "Text: Click to upload or drag and drop PDF, JPG, PNG up to 10MB", "Click to upload or drag and drop PDF, JPG, PNG up to 10MB"],
        ["unclaimedbodyr.9", "Text: I confirm that the information provided is accurate to th…", "I confirm that the information provided is accurate to the best of my knowledge and consent to being contacted regarding this Sewa request."],
        ["unclaimedbodyr.10", "Text: Submitting a request does not guarantee acceptance of a c…", "Submitting a request does not guarantee acceptance of a case. Assistance is subject to verification, required authorisation, applicable formalities and availability."],
        ["unclaimedbodyr.11", "Text: Thank you. Your Sewa request has been received. Our team …", "Thank you. Your Sewa request has been received. Our team will review the information and respond further."],
        ["ureq.step1", "How it works – step 1 title", "Receive"],
        ["ureq.step1.text", "How it works – step 1 text", "We receive the request and details."],
        ["ureq.step2", "How it works – step 2 title", "Review"],
        ["ureq.step2.text", "How it works – step 2 text", "Our team reviews available case information."],
        ["ureq.step3", "How it works – step 3 title", "Coordinate"],
        ["ureq.step3.text", "How it works – step 3 text", "If eligible, we coordinate the required support."],
        ["ureq.step4", "How it works – step 4 title", "Stand Beside"],
        ["ureq.step4.text", "How it works – step 4 text", "We stand beside the family or case with dignity and care."],
        ["ureq.name", "Form – name label", "Full Name"],
        ["ureq.name.ph", "Form – name placeholder", "Enter your full name"],
        ["ureq.phone", "Form – phone label", "Phone Number"],
        ["ureq.phone.ph", "Form – phone placeholder", "Enter your phone number"],
        ["ureq.email", "Form – email label", "Email"],
        ["ureq.email.ph", "Form – email placeholder", "Enter your email address"],
        ["ureq.city", "Form – city label", "City / Location"],
        ["ureq.city.ph", "Form – city placeholder", "Enter city or location"],
        ["ureq.organization", "Form – organization label", "Organisation / Institution (If applicable)"],
        ["ureq.organization.ph", "Form – organization placeholder", "Enter organisation or institution"],
        ["ureq.authority", "Form – authority label", "Hospital / Police Station / Authority (If applicable)"],
        ["ureq.authority.ph", "Form – authority placeholder", "Enter hospital, police station or authority"],
      ],
      "FAQ & bottom band": [
        ["unclaimedbodyf.1", "Text: Dignity Until The Very End", "Dignity Until The Very End"],
        ["unclaimedbodyf.2", "Text: When Someone Has No One, Humanity Must Stand Beside Them.", "When Someone Has No One, Humanity Must Stand Beside Them."],
        ["unclaimedbodyf.3", "Text: Every final journey deserves dignity, care and respect.", "Every final journey deserves dignity, care and respect."],
        ["unclaimedbodyf.4", "Text: Request Sewa Help", "Request Sewa Help"],
        ["unclaimedbodyf.5", "Text: Support The Mission", "Support The Mission"],
      ],

    }),
  ],
};

/** Text sections of site parts shown on many pages: they are read on every page, like the footer. */
export const GLOBAL_TEXT_KEYS: string[] = ["side-buttons-texts"];

export const ALL_TEXT_SECTIONS: LandingSectionContent[] = Object.values(PAGE_TEXT_SECTIONS).flat();

/** The defaults' fields with the saved values put in (by field key: fields added later still show up). */
export function mergeTextSection(fallback: LandingSectionContent, saved?: LandingSectionContent): LandingSectionContent {
  if (!saved) return fallback;
  const savedByKey = new Map((saved.fields ?? []).map((f) => [f.key, f.value]));
  return {
    ...fallback,
    fields: (fallback.fields ?? []).map((f) => {
      const value = savedByKey.get(f.key);
      return typeof value === "string" ? { ...f, value } : f;
    }),
  };
}

/** A page's sections with its text sections added (or, when already there, merged field by field). */
export function withPageTexts(page: string, sections: LandingSectionContent[], saved?: LandingSectionContent[]): LandingSectionContent[] {
  const extra = PAGE_TEXT_SECTIONS[page];
  if (!extra?.length) return sections;
  const savedByKey = new Map((saved ?? []).map((s) => [s.key, s]));
  const keys = new Set(extra.map((s) => s.key));
  return [...sections.filter((s) => !keys.has(s.key)), ...extra.map((s) => mergeTextSection(s, savedByKey.get(s.key)))];
}
