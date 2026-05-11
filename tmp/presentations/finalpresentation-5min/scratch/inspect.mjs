import { PresentationFile } from '@oai/artifact-tool';
const p='C:/Users/deepg/Documents/Codex/GEN-SERV/Finalpresentation_5min.pptx';
const pres = await PresentationFile.importPptx({ path: p });
console.log('ok', !!pres);
console.log('slides', pres.slides?.length);
console.log('slides keys', Object.getOwnPropertyNames(Object.getPrototypeOf(pres.slides)).slice(0,60));
console.log('slide keys', pres.slides?.[0] ? Object.getOwnPropertyNames(Object.getPrototypeOf(pres.slides[0])).slice(0,80) : []);
