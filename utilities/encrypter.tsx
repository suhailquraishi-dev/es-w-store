// utils/hashUtils.js

export const sha256 = async (str: string) => {
    const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    const hashArray = Array.from(new Uint8Array(hashBuffer)); // Convert buffer to array
    const hashHex = hashArray
      .map((byte) => byte.toString(16).padStart(2, '0')) // Convert each byte to hex
      .join('');
    return hashHex;
  };
  