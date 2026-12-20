import type { VerifiedPackDetail } from './verifiedTypes';
import { VERIFIED_PACK_1 } from './verifiedPack1';
import { VERIFIED_PACK_2A } from './verifiedPack2a';
import { VERIFIED_PACK_2B } from './verifiedPack2b';
import { VERIFIED_PACK_3 } from './verifiedPack3';
import { VERIFIED_PACK_4A } from './verifiedPack4a';
import { VERIFIED_PACK_4B } from './verifiedPack4b';
import { VERIFIED_PACK_5 } from './verifiedPack5';

export const VERIFIED_PACK_DETAILS: Record<string, VerifiedPackDetail> = {
  ...VERIFIED_PACK_1,
  ...VERIFIED_PACK_2A,
  ...VERIFIED_PACK_2B,
  ...VERIFIED_PACK_3,
  ...VERIFIED_PACK_4A,
  ...VERIFIED_PACK_4B,
  ...VERIFIED_PACK_5,
};
