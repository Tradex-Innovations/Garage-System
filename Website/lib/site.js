export const site = {
  name: 'DC Motors Ltd',
  email: 'info@dcmotorsltd.co.uk',
  phone: '01242 783053',
  telephone: '+441242783053',
  mobile: '07598 041341',
  mobileTelephone: '+447598041341',
  whatsapp: 'https://wa.me/447598041341',
  address: 'Unit 02, Neptune Business Park, Cheltenham, GL51 9FB',
  maps: 'https://www.google.com/maps/search/?api=1&query=DC+Motors+Ltd+Neptune+Business+Park+Cheltenham+GL51+9FB',
};

export function siteOrigin() {
  return new URL(process.env.SITE_URL || 'http://127.0.0.1:3001').origin;
}

export function siteUrl(path = '/') { return `${siteOrigin()}${basePath}${path}`; }

export const indexable = () => process.env.SITE_INDEXABLE === 'true';
import { basePath } from './hosting.js';
