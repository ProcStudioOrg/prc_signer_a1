// Rótulos da tela de verificação. Funções puras sobre a resposta de
// POST /api/v1/verify/pdf.
//
// A API separa três eixos por assinatura e a tela não pode colapsá-los:
//   • integridade  — `integrityValid` (o documento não foi alterado);
//   • prazo        — `certificateValid` (SÓ a data de validade do certificado);
//   • confiança    — `chainStatus` (verified | untrusted | unverified) e
//                    `chainReason` (self_signed, untrusted_root, ...).
// `valid` = integridade E prazo E não revogado; NÃO olha a cadeia. Por isso o
// título só diz "Assinatura válida" quando toda cadeia é ICP-Brasil verificada.

export const CHAIN_VERIFIED = 'verified';
export const CHAIN_UNTRUSTED = 'untrusted';
export const SELF_SIGNED = 'self_signed';

/** Título e tom do cabeçalho do resultado: tone é 'ok' | 'warn' | 'bad'. */
export function verifySummary(result) {
  const sigs = (result && result.signatures) || [];
  if (!result || !result.valid || sigs.length === 0) {
    return { tone: 'bad', title: 'Assinatura inválida' };
  }
  if (sigs.some((s) => s.chainStatus === CHAIN_UNTRUSTED)) {
    return { tone: 'warn', title: 'Assinatura íntegra, certificado não confiável' };
  }
  if (sigs.some((s) => s.chainStatus !== CHAIN_VERIFIED)) {
    return { tone: 'warn', title: 'Assinatura íntegra, cadeia não conferida' };
  }
  return { tone: 'ok', title: 'Assinatura válida' };
}

/** Linha "Cadeia" de cada assinatura. */
export function chainDisplay(sig) {
  if (sig && sig.chainStatus === CHAIN_VERIFIED) {
    return { text: '✓ ICP-Brasil verificada', cls: 'v-ok' };
  }
  if (sig && sig.chainStatus === CHAIN_UNTRUSTED) {
    return sig.chainReason === SELF_SIGNED
      ? { text: '✗ Autoassinado', cls: 'v-bad' }
      : { text: '✗ Cadeia não confiável', cls: 'v-bad' };
  }
  return { text: 'Não conferida', cls: 'v-neutral' };
}

/** Linha "Validade": só o prazo do certificado, nunca a confiança. */
export function periodDisplay(sig) {
  return sig && sig.certificateValid
    ? { text: '✓ no prazo', cls: 'v-ok' }
    : { text: '✗ fora do prazo', cls: 'v-bad' };
}

/** Linha "Revogação". A consulta OCSP é desligada por decisão de produto. */
export function revocationDisplay(rev) {
  switch (rev && rev.state) {
    case 'GOOD': return { text: '✓ não revogado', cls: 'v-ok' };
    case 'REVOKED': return { text: '✗ revogado', cls: 'v-bad' };
    case 'NOT_CHECKED': return { text: 'não verificada', cls: 'v-neutral' };
    case 'UNKNOWN': return { text: 'situação desconhecida', cls: 'v-neutral' };
    case 'ERROR': return { text: 'não verificada (falha na consulta)', cls: 'v-neutral' };
    default: return { text: '—', cls: '' };
  }
}
