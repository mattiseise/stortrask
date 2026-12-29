import {galleryStore,readGallery} from '../lib/gallery.mjs';
export default async request => readGallery(request,galleryStore());
