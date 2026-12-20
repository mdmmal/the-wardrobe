export const MODEL=Object.freeze({
 name:'U²-Net-small (U2NETP)',url:'https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx',
 bytes:4574861,sha256:'309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8',runtime:'1.31.1'
});
export const SIDE=320;
export async function verifyWeights(bytes){
 if(bytes.byteLength!==MODEL.bytes)throw Error('Unexpected model size');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(digest!==MODEL.sha256)throw Error('Unexpected model digest');
}
