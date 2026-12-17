import calendar from './calendar.svg';
import check from './check.svg';
import checkCircle from './check-circle.svg';
import chevronRight from './chevron-right.svg';
import creditCard from './credit-card.svg';
import discount from './discount.svg';
import facebook from './facebook.svg';
import globe from './globe.svg';
import historyForward from './history-forward.svg';
import home from './home.svg';
import instagram from './instagram.svg';
import layers from './layers.svg';
import mail from './mail.svg';
import menu from './menu.svg';
import packageIcon from './package.svg';
import phone from './phone.svg';
import pin from './pin.svg';
import pinSolid from './pin-solid.svg';
import plane from './plane.svg';
import search from './search.svg';
import shield from './shield.svg';
import ship from './ship.svg';
import tiktok from './tiktok.svg';
import user from './user.svg';
import users from './users.svg';
import whatsapp from './whatsapp.svg';

export const icons = {
    calendar,
    check,
    'check-circle': checkCircle,
    'chevron-right': chevronRight,
    'credit-card': creditCard,
    discount,
    facebook,
    globe,
    'history-forward': historyForward,
    home,
    instagram,
    layers,
    mail,
    menu,
    package: packageIcon,
    phone,
    pin,
    'pin-solid': pinSolid,
    plane,
    search,
    shield,
    ship,
    tiktok,
    user,
    users,
    whatsapp,
} as const;

export type IconName = keyof typeof icons;
