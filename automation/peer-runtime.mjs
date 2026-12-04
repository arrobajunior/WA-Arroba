import {createServer} from 'node:http';
import {openProbeAuth} from './probe-auth.mjs';
import {createPeerController} from './peer-controller.mjs';
import {PEER_PATHS,verifyPeerRequest,peerEnvelope} from './peer-protocol.mjs';
import {peerConfig} from './peer-config.mjs';
import {openPeerSigningKey} from './peer-signing-key.mjs';
import {createPeerObservationSigner} from './peer-observation.mjs';
export async function createPeerServer({config,controller,host='::',now=Date.now}={}){
 const nonces=new Map();let closing=false;
 const server=createServer(async(req,res)=>{
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
  if(req.method==='GET'&&req.url==='/health')return send(200,{ok:true,mode:'pairing_only'});
  if(!PEER_PATHS.includes(req.url))return send(404,{error:'NOT_FOUND'});
  try{
   if(closing||req.method!=='POST'||req.headers.cookie||req.headers.origin||req.headers['content-type']!=='application/json')throw Error();
   const nonce=verifyPeerRequest(config.secret,req.url,req.headers,{now});for(const [n,time]of nonces)if(time<now()-120000)nonces.delete(n);
   if(nonces.has(nonce)||nonces.size>=500)throw Error();nonces.set(nonce,now());
   const chunks=[];let size=0;for await(const part of req){size+=part.length;if(size>2)throw Error();chunks.push(part);}if(Buffer.concat(chunks).toString()!=='{}')throw Error();
   const result=await (req.url.endsWith('/probe-receipt')?controller.probeReceipt():req.url.endsWith('/receipt-status')?controller.receiptStatus():req.url.endsWith('/probe-arm')?controller.armProbe():req.url.endsWith('/probe-report')?controller.probeReport():req.url.endsWith('/renew')?controller.renew():req.url.endsWith('/connect')?controller.connect():req.url.endsWith('/qr')?controller.qr():controller.status());send(200,peerEnvelope(config.secret,nonce,result,{now}));
  }catch{send(401,{error:'PEER_REQUEST_REJECTED'});}
 });server.requestTimeout=5000;server.headersTimeout=5000;server.maxHeadersCount=30;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(config.port,host,resolve);});
 return {server,close:async()=>{if(closing)return;closing=true;server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await controller.close();}};
}
export async function runPeer(env=process.env){
 // Libsignal may use console directly. This isolated process emits only our fixed status projection.
 for(const name of ['log','info','warn','error','debug','trace','dir'])console[name]=()=>{};
 const config=peerConfig(env);let service,controller,stopping=false;let startupDone;const startup=new Promise(r=>startupDone=r);
 const close=async()=>{if(stopping)return;stopping=true;await startup;try{await service?.close();}catch{process.exitCode=1;}};
 const fatal=()=>{process.exitCode=1;process.stderr.write('PEER_RUNTIME_STOPPED\n');void close();};
 process.on('SIGTERM',()=>{void close();});process.on('SIGINT',()=>{void close();});process.on('unhandledRejection',fatal);process.on('uncaughtException',fatal);
 try{const signing=config.receiptsEnabled?await openPeerSigningKey(config.dataDir):null;
  const observationSigner=signing?createPeerObservationSigner({...config,privateKey:signing.privateKey}):null;
  if(observationSigner)process.stdout.write(JSON.stringify({action:'peer.signing_public_info',revision:config.revision,...observationSigner.publicInfo()})+'\n');
  const auth=await openProbeAuth(config.dataDir);controller=createPeerController({...config,observationSigner,auth,onFatal:fatal,onReceiptState:value=>process.stdout.write(JSON.stringify({action:'peer.receipt_state',...value})+'\n'),onState:value=>process.stdout.write(JSON.stringify({action:'peer.state_changed',time:new Date().toISOString(),...value})+'\n')});
  service=await createPeerServer({config,controller});startupDone();if(stopping){await service.close();return;}controller.restore();
 }catch{startupDone();await controller?.close().catch(()=>{});fatal();}
 return {close};
}
