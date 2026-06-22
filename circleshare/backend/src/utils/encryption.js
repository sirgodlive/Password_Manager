const CryptoJS = require('crypto-js');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-32-byte-key-for-aes-256';

const encryptCredentials = (credentials) => {
  try {
    const encryptedUsername = CryptoJS.AES.encrypt(
      credentials.username,
      ENCRYPTION_KEY
    ).toString();
    const encryptedPassword = CryptoJS.AES.encrypt(
      credentials.password,
      ENCRYPTION_KEY
    ).toString();

    return {
      username: encryptedUsername,
      password: encryptedPassword,
    };
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt credentials');
  }
};

const decryptCredentials = (encryptedCredentials) => {
  try {
    const decryptedUsername = CryptoJS.AES.decrypt(
      encryptedCredentials.username,
      ENCRYPTION_KEY
    ).toString(CryptoJS.enc.Utf8);
    const decryptedPassword = CryptoJS.AES.decrypt(
      encryptedCredentials.password,
      ENCRYPTION_KEY
    ).toString(CryptoJS.enc.Utf8);

    return {
      username: decryptedUsername,
      password: decryptedPassword,
    };
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt credentials');
  }
};

module.exports = {
  encryptCredentials,
  decryptCredentials,
};