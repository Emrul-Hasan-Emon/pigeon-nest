import { FileSizeLimits } from '../shared/validation/file-validation.constant';

// Review rules in one place.
export const EDIT_WINDOW_DAYS = 30; // a review or reply can be edited this long after it is posted
export const MAX_REVIEW_IMAGES = 5;
export const MAX_IMAGE_BYTES = FileSizeLimits.image;
export const TITLE_MAX = 150;
export const COMMENT_MAX = 2000;
export const REPLY_MAX = 1000;
export const NOTE_MAX = 1000;
// Nesting shown in the UI. A reply to a reply at this depth lands beside it, with an @name.
export const MAX_REPLY_DEPTH = 4;
export const MAX_REPLIES_PER_REVIEW = 200;
