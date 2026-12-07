# Website page seeds

Har page ka content aur images, bilkul waise hi jaise local website par dikhte hain. Saari images
`public/` folder ki local files hain (jaise `/hero-images/1.png`), purane Cloudinary ka koi link nahi hai.

- `pages/<pageKey>.json`: ek page ka seed, `{ enabled, seo, sections }`. Ye wahi shape hai jo `settings` document mein hota hai.
- `all-pages.json`: saare pages ek file mein.
- `apply-seed.mjs`: seeds ko database mein likhne ke liye (neeche dekho).

## Kaunse pages

| pageKey | Route | Note |
|---|---|---|
| landingPage | `/` | Home page, plus Topbar, Navbar aur Footer jo har page par dikhte hain |
| servicesPage | `/services` | |
| specialServicePage | `/specialservices` | Support for Needy Families |
| unclaimedBodyPage | `/unclaimed-body-sewa` | |
| funeralDecorationPage | `/furaldecoration` | |
| callingRelativesPage | `/callingrelativesservices` | |
| harsevanPage | `/harsevanservices` | |
| csrPage | `/csr` | |
| trackPage | `/track` | |
| privacyPage | `/privacy-policy` | |
| termsPage | `/terms` | |
| refundPage | `/refund-policy` | |
| conductPage | `/code-of-conduct` | |
| disclaimerPage | `/disclaimer` | Website is page ka sirf `enabled` aur `seo` padhti hai |
| careersPage + 4 career steps | `/careers/...` | Sirf `enabled` aur `seo` padhe jaate hain |
| notFoundPage | 404 | Sirf `seo` padha jaata hai |

Ye pages live par pehle se sahi dikh rahe the, isliye inke seed nahi bane: About Us, Media, Contact Us,
Request Help, Donate, Blog (Help & Information), Become a Volunteer, Partner With Us, Photo Gallery,
Video Gallery, Ground Support, Ambulance & Body Transport, Ritual Material Support aur Priest & Ritual Guidance.

## Database mein kaise daalein

Pehle dry run chalao. Ye sirf batata hai ki kya badlega, kuch likhta nahi:

```bash
MONGODB_URI="mongodb://..." node seed/apply-seed.mjs
```

Phir likhne ke liye:

```bash
MONGODB_URI="mongodb://..." node seed/apply-seed.mjs --apply
MONGODB_URI="mongodb://..." node seed/apply-seed.mjs --apply --only=landingPage,csrPage   # sirf kuch pages
```

- Sirf upar wale page keys badalte hain. Baaki settings jaisi hain waisi rehti hain.
- `MONGODB_URI` jaan-boojh kar command mein hi dena padta hai, script `.env` nahi padhti. Isse galti se galat database (jaise live) mein data nahi jaayega.
- Script ko `moksha-backend-v1/node_modules` ka `mongodb` package chahiye.
- Seed daalne ke baad backend restart karo, kyunki wo settings thodi der memory mein rakhta hai.
