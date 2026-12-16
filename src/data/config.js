export const OWNER_NAME = 'Dr. K. Ramkumar';

export const CONFIG = {
  companyName:    'SVR IREAL CITY',
  chairmanName:   'Dr. K. Ramkumar',
  ownerName:      OWNER_NAME,
  ownerTitle:     'Chairman — SVR IREAL CITY',
  experience:     '15+ Years',
  whatsappNumber: '919342044778',
  whatsappDisplay:'+91 93420 44778',
  businessEmail:  'contact@svrirealcity.com',
  headOffice:     'Plot No.187, 2nd Cross Street, Shanthi Nagar, Chrompet, Chennai – 600 044',
  branchOffice:   'No.453A, ECR Road, Krishnaveni Complex, Pudhupatinam, Kalpakkam, Chennai – 603 102',
  serviceLocation:'Chennai, Tamil Nadu, India',
};

export function getWhatsAppUrl(msg) {
  const defaultMsg = `Hi ${OWNER_NAME}, I'm looking for a property in Chennai. Could you help me?`;
  const text = encodeURIComponent(msg || defaultMsg);
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;
}
