import { back } from './back';
import { check } from './check';
import { chevronDown } from './chevron-down';
import { close } from './close';
import { eye } from './eye';
import { eyeOff } from './eye-off';
import { file } from './file';
import { grip } from './grip';
import { minus } from './minus';
import { more } from './more';
import { plus } from './plus';
import { print } from './print';
import { search } from './search';
import { upload } from './upload';

/**
 * Every icon, by the name a block passes to Icon. Each icon lives in its own
 * file in this folder; a new icon is a new file, imported and listed here.
 */
export const icons = {
  plus,
  back,
  'chevron-down': chevronDown,
  search,
  check,
  more,
  print,
  minus,
  close,
  grip,
  upload,
  file,
  eye,
  'eye-off': eyeOff,
};

export type IconName = keyof typeof icons;
