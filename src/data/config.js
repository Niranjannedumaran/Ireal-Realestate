export const OWNER_NAME = 'Dr. K. Ramkumar';

export const CONFIG = {
  companyName:    'SVR IREAL CITY',
  chairmanName:   'Dr. K. Ramkumar',
  ownerName:      OWNER_NAME,
  ownerTitle:     'Chairman — SVR IREAL CITY',
  experience:     '15+ Years',
  whatsappNumber: '919940169572',
  whatsappDisplay:'+91 99401 69572',
  instagramHandle: 'svrirealcity_1000',
  instagramUrl: 'https://www.instagram.com/svrirealcity_1000/',
  youtubeUrl:     'https://www.youtube.com/@SVRirealcity1000',
  facebookUrl:    'https://www.facebook.com/p/SVR-ireal-city-61576578533387/',
  businessEmail:  'contact@svrirealcity.com',
  headOffice:     'Plot No.187, 2nd Cross Street, Shanthi Nagar, Chrompet, Chennai – 600 044',
  branchOffice:   'No.453A, ECR Road, Krishnaveni Complex, Pudhupatinam, Kalpakkam, Chennai – 603 102',
  serviceLocation:'Chennai, Tamil Nadu, India',
  // SEO Configuration
  siteTitle:       'SVR IREAL CITY | DTCP Approved Residential Plots in Chennai',
  siteDescription: 'SVR IREAL CITY - Premium residential and plotted developments in Chennai. ISO 9001:2015 certified. 15+ years experience. Contact: +91 99401 69572',
  siteKeywords:    'svr ireal city, svr real estate, residential plots chennai, dvcp approved plots, chennai plots, agp highway park, chennai real estate developer',
  defaultTitle:    'SVR IREAL CITY',
  defaultDescription:'SVR IREAL CITY - DTCP approved residential plots and real estate developments in Chennai',
};

export function getWhatsAppUrl(msg) {
  const defaultMsg = `Hi ${OWNER_NAME}, I'm looking for a property in Chennai. Could you help me?`;
  const text = encodeURIComponent(msg || defaultMsg);
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;
}
