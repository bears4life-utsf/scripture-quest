import { q } from './helpers.ts'
import type { AuthoredQuestion } from '../lib/question-types.ts'
import { BOM_QUESTIONS } from './authored-bom.ts'
import { OT_QUESTIONS } from './authored-ot.ts'
import { NT_QUESTIONS } from './authored-nt.ts'
import { DC_QUESTIONS } from './authored-dc.ts'
import { PGP_QUESTIONS } from './authored-pgp.ts'
import { EXTRA_QUESTIONS } from './authored-extra.ts'
import { QUALITY_QUESTIONS } from './authored-quality.ts'

export const AUTHORED_QUESTIONS: AuthoredQuestion[] = [
  ...BOM_QUESTIONS,
  ...OT_QUESTIONS,
  ...NT_QUESTIONS,
  ...DC_QUESTIONS,
  ...PGP_QUESTIONS,
  ...EXTRA_QUESTIONS,
  ...QUALITY_QUESTIONS,
]

void q
