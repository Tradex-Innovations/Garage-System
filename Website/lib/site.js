export const site = {
  name: 'DC Motors Ltd',
  email: 'info@dcmotorsltd.co.uk',
  phone: '01242 783053',
  telephone: '+441242783053',
  mobile: '07598 041341',
  mobileTelephone: '+447598041341',
  whatsapp: 'https://wa.me/447598041341',
  facebook: 'https://web.facebook.com/profile.php?id=61567624917245',
  address: 'Unit 02, Neptune Business Park, Cheltenham, GL51 9FB',
  maps: 'https://www.google.com/maps/search/?api=1&query=DC+Motors+Ltd+Neptune+Business+Park+Cheltenham+GL51+9FB',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2461.3656619603103!2d-2.0934186999999995!3d51.90903939999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48711bf13079577b%3A0x7f48aaa5157b692f!2sDC%20Motors%20Ltd!5e0!3m2!1sen!2slk!4v1796368608331!5m2!1sen!2slk',
};

export function siteOrigin() {
  return new URL(process.env.SITE_URL || 'http://127.0.0.1:3001').origin;
}

export function siteUrl(path = '/') { return `${siteOrigin()}${basePath}${path}`; }

export const indexable = () => process.env.SITE_INDEXABLE === 'true';
import { basePath } from './hosting.js';
