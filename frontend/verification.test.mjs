import assert from 'node:assert/strict';
import test from 'node:test';

import {
  chainDisplay,
  periodDisplay,
  revocationDisplay,
  verifySummary,
} from './src/lib/verification.js';

// Assinatura como o /verify/pdf devolveu em 14/10/2026 para o PDF fictício
// assinado com certificado autoassinado: `valid` e `certificateValid` true,
// mas a cadeia é untrusted/self_signed e a revogação não foi consultada.
const selfSigned = {
  index: 1,
  certificateType: 'OTHER',
  valid: true,
  integrityValid: true,
  certificateValid: true,
  coversWholeDocument: true,
  chainStatus: 'untrusted',
  chainReason: 'self_signed',
  revocation: { state: 'NOT_CHECKED' },
};

const icp = {
  ...selfSigned,
  certificateType: 'ICP_BRASIL',
  chainStatus: 'verified',
  chainReason: 'chain_verified',
};

const result = (...signatures) => ({ valid: true, totalSignatures: signatures.length, signatures });

test('autoassinado não aparece como assinatura válida nem como certificado válido', () => {
  const summary = verifySummary(result(selfSigned));
  assert.equal(summary.tone, 'warn');
  assert.equal(summary.title, 'Assinatura íntegra, certificado não confiável');
  assert.deepEqual(chainDisplay(selfSigned), { text: '✗ Autoassinado', cls: 'v-bad' });
  assert.deepEqual(revocationDisplay(selfSigned.revocation), { text: 'não verificada', cls: 'v-neutral' });
});

test('cadeia ICP-Brasil verificada é a única que vira "Assinatura válida"', () => {
  assert.deepEqual(verifySummary(result(icp)), { tone: 'ok', title: 'Assinatura válida' });
  assert.deepEqual(chainDisplay(icp), { text: '✓ ICP-Brasil verificada', cls: 'v-ok' });
});

test('raiz fora do truststore é cadeia não confiável', () => {
  const govbr = { ...icp, certificateType: 'GOV_BR', chainStatus: 'untrusted', chainReason: 'untrusted_root' };
  assert.deepEqual(chainDisplay(govbr), { text: '✗ Cadeia não confiável', cls: 'v-bad' });
  assert.equal(verifySummary(result(govbr)).title, 'Assinatura íntegra, certificado não confiável');
});

test('uma assinatura não confiável num documento misto rebaixa o título', () => {
  assert.equal(verifySummary(result(icp, selfSigned)).tone, 'warn');
});

test('cadeia não conferida (ou ausente) não é tratada como verificada', () => {
  const unverified = { ...icp, chainStatus: 'unverified', chainReason: 'no_truststore' };
  assert.deepEqual(verifySummary(result(unverified)), {
    tone: 'warn',
    title: 'Assinatura íntegra, cadeia não conferida',
  });
  assert.deepEqual(chainDisplay(unverified), { text: 'Não conferida', cls: 'v-neutral' });
  const legacy = { ...icp, chainStatus: undefined, chainReason: undefined };
  assert.equal(verifySummary(result(legacy)).tone, 'warn');
});

test('documento inválido continua inválido, qualquer que seja a cadeia', () => {
  assert.deepEqual(verifySummary({ ...result(icp), valid: false }), {
    tone: 'bad',
    title: 'Assinatura inválida',
  });
  assert.equal(verifySummary({ valid: true, signatures: [] }).tone, 'bad');
});

test('"Validade do certificado" fala só de prazo', () => {
  assert.deepEqual(periodDisplay(selfSigned), { text: '✓ no prazo', cls: 'v-ok' });
  assert.deepEqual(periodDisplay({ ...selfSigned, certificateValid: false }), {
    text: '✗ fora do prazo',
    cls: 'v-bad',
  });
});

test('revogação sem estado conhecido nunca aparece como consultada', () => {
  assert.equal(revocationDisplay({ state: 'GOOD' }).cls, 'v-ok');
  assert.equal(revocationDisplay({ state: 'REVOKED' }).cls, 'v-bad');
  assert.equal(revocationDisplay({ state: 'UNKNOWN' }).cls, 'v-neutral');
  assert.equal(revocationDisplay({ state: 'ERROR' }).cls, 'v-neutral');
  assert.deepEqual(revocationDisplay(null), { text: '—', cls: '' });
});
