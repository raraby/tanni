/* 端末の中で画像の文字を読む（Tesseract / Apache License 2.0）。画像は外に送らない */
const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]));
importScripts(simd?'core-simd.js':'core.js');
let M,api;
const init=(async()=>{
  M=await TesseractCore({locateFile:f=>new URL(f,self.location.href).href,print:()=>{},printErr:()=>{}});
  const r=await fetch('jpn.traineddata');if(!r.ok)throw new Error('data '+r.status);
  M.FS.writeFile('jpn.traineddata',new Uint8Array(await r.arrayBuffer()));
  api=new M.TessBaseAPI();if(api.Init(null,'jpn'))throw new Error('init');
  api.SetVariable('preserve_interword_spaces','1');api.SetVariable('user_defined_dpi','300');
  postMessage({ready:1})})();
init.catch(e=>postMessage({fail:String(e&&e.message||e)}));
onmessage=async e=>{const{id,buf,psm}=e.data;try{await init;M.FS.writeFile('/input',new Uint8Array(buf));api.SetPageSegMode(psm);api.SetImageFile();api.Recognize(null);postMessage({id,tsv:api.GetTSVText(0)})}catch(x){postMessage({id,err:String(x&&x.message||x)})}};
