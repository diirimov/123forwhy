// PTSD: the inherited Alzheimer's modules register their own shots and captions at load. Only their drawing code is
// wanted here, so the lists are emptied before the PTSD shots are declared.
'use strict';
SHOTS.length = 0; CAPS.length = 0; if (typeof TITLES !== 'undefined') TITLES.length = 0; AZ_FLASH.length = 0;
