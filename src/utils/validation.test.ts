import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEmailFormat, validatePhoneNumber } from './validation';

test('validateEmailFormat accepts realistic Gmail and custom domains', () => {
  assert.equal(validateEmailFormat('azkaazeem804@gmail.com'), null);
  assert.equal(validateEmailFormat('hello@aurelialeather.pk'), null);
  assert.equal(validateEmailFormat('sara.khan92@outlook.com'), null);
});

test('validateEmailFormat rejects fake, disposable, typo, and short Gmail addresses', () => {
  assert.ok(validateEmailFormat('abc@gmail.com'));
  assert.ok(validateEmailFormat('123456@gmail.com'));
  assert.ok(validateEmailFormat('aaaaaa@gmail.com'));
  assert.ok(validateEmailFormat('qwerty@gmail.com'));
  assert.ok(validateEmailFormat('user@mailinator.com'));
  assert.ok(validateEmailFormat('name@gmial.com'));
  assert.ok(validateEmailFormat('someone@example.com'));
  assert.ok(validateEmailFormat('azka..khan@gmail.com'));
});

test('validatePhoneNumber accepts real Pakistani and international numbers', () => {
  assert.equal(validatePhoneNumber('03161132149'), null);
  assert.equal(validatePhoneNumber('0300-4829173'), null);
  assert.equal(validatePhoneNumber('+92 321 5567812'), null);
  assert.equal(validatePhoneNumber('+44 7700 900123'), null);
});

test('validatePhoneNumber rejects random, fake, repeated, and sequential numbers', () => {
  assert.ok(validatePhoneNumber('12345678900'));
  assert.ok(validatePhoneNumber('03001234567'));
  assert.ok(validatePhoneNumber('03000000000'));
  assert.ok(validatePhoneNumber('03991234567'));
  assert.ok(validatePhoneNumber('03111111111'));
  assert.ok(validatePhoneNumber('+12345678901'));
  assert.ok(validatePhoneNumber('0000000000'));
});
