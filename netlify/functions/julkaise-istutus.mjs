import {galleryStore,manageGallery} from '../lib/gallery.mjs';
export const config = {rateLimit:{action:'rate_limit',aggregateBy:['ip'],windowSize:60,windowLimit:30}};
export default async request => manageGallery(request,galleryStore());
