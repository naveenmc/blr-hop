const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');

const key = Buffer.from(process.env.BLR_BUILD_KEY || '', 'hex');
if (key.length !== 32) throw new Error('Missing BLR_BUILD_KEY');
const build = path.join(__dirname, 'Build');
const input = fs.readFileSync(path.join(build, 'CitywideWeb.data.enc'));
const nonce = input.subarray(0, 12);
const tag = input.subarray(input.length - 16);
const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonce);
decipher.setAuthTag(tag);
const output = Buffer.concat([decipher.update(input.subarray(12, input.length - 16)), decipher.final()]);
fs.writeFileSync(path.join(build, 'CitywideWeb.data.br'), output);
console.log('Citywide Unity data prepared');
