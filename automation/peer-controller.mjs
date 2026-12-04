import {createPeerProbe} from './peer-probe.mjs';
import makeWASocket,{Browsers} from '@whiskeysockets/baileys';
import pino from 'pino';
import QRCode from 'qrcode';
export function createPeerController({auth,phone,appPhone=phone,revision,version,observationSigner=null,onReceiptState=()=>{},socketFactory=makeWASocket,qrImage=qr=>QRCode.toDataURL(qr,{width:320,margin:2}),now=Date.now,setTimer=setTimeout,clearTimer=clearTimeout,onState=()=>{},onFatal=()=>{}}={}){
 if(!auth||!/^\d{6,20}$/.test(phone||'')||!/^[a-f0-9]{40}$/.test(revision||'')||!Array.isArray(version)||version.length!==3)throw Error('PEER_CONFIG_INVALID');
 const probe=createPeerProbe({phone,appPhone,revision,now,observationSigner,onReceiptState});
 let socket,phase='idle',code=0,qr=null,qrUntil=0,generation=0,qrGeneration=0,stopped=false,retries=0,restarts=0,renewing=false,timer;
 const status=()=>({mode:'pairing_only',state:phase,revision,phone_suffix:phone.slice(-4),qr_available:phase==='qr'&&qr!==null&&now()<qrUntil,code});
 const change=(next,errorCode=0)=>{phase=next;code=Number.isInteger(errorCode)&&errorCode>=0&&errorCode<=999?errorCode:0;if(next!=='qr'){qr=null;qrUntil=0;}onState({state:phase,code});};
 const fatal=()=>{if(stopped)return;change('blocked');void close().catch(()=>{}).then(onFatal);};
 function connect(automatic=false){
  if(stopped||phase==='logged_out'||phase==='blocked')throw Error('PEER_REVIEW_REQUIRED');
  if(socket||timer||renewing)return status();if(!automatic){retries=0;restarts=0;}const own=++generation;change('connecting');
  socket=socketFactory({auth:auth.state,version:[...version],logger:pino({level:'silent'}),browser:Browsers.ubuntu('Chrome'),markOnlineOnConnect:false,syncFullHistory:false,shouldSyncHistoryMessage:()=>false,connectTimeoutMs:30000,defaultQueryTimeoutMs:30000});const current=socket;
  current.ev.on('messages.upsert',event=>{if(!stopped&&own===generation)void probe.observe(current,event,phase==='connected');});
  current.ev.on('messages.update',updates=>{if(!stopped&&own===generation)void probe.acknowledge(updates,current).catch(fatal);});
  current.ev.on('creds.update',()=>{if(!stopped&&own===generation)auth.save().catch(fatal);});
  current.ev.on('connection.update',update=>{if(stopped||own!==generation)return;
   if(update.qr){const sequence=++qrGeneration;qr=null;change('qr');qrUntil=now()+45000;void Promise.resolve(qrImage(update.qr)).then(image=>{if(!stopped&&own===generation&&sequence===qrGeneration&&phase==='qr'&&now()<qrUntil)qr=image;}).catch(fatal);}
   if(update.connection==='open'){
    const number=String(current.user?.id||'').split('@')[0].split(':')[0];
    if(number!==phone){change('blocked');generation++;socket=null;current.end(Error('PEER_NUMBER_MISMATCH'));return;}
    retries=0;change('connected');
   }
   if(update.connection==='close'){
    probe.cancel();generation++;socket=null;const cause=update.lastDisconnect?.error?.output?.statusCode;
    if(cause===401||cause===440){change('logged_out',cause);return;}
    change('disconnected',cause);
    // Pairing's restart-required is separate from expired-QR/network attempts.
    const allowed=cause===515?++restarts<=2:++retries<=3;
    if(allowed){timer=setTimer(()=>{timer=null;void Promise.resolve(auth.drain?.()).then(()=>{if(!stopped)connect(true);}).catch(fatal);},cause===515?250:Math.min(8000,2000*retries));timer?.unref?.();}
   }
  });return status();
 }
 async function close(){if(stopped)return;probe.cancel();stopped=true;clearTimer(timer);timer=null;generation++;const current=socket;socket=null;qr=null;current?.end(Error('PEER_SHUTDOWN'));await auth.close();}
 async function renew(){
  if(stopped||renewing||phase!=='logged_out'||socket||timer||typeof auth.renew!=='function')throw Error('PEER_RENEW_REFUSED');
  renewing=true;generation++;try{await auth.renew();change('idle');}catch(e){fatal();throw e;}finally{renewing=false;}
  return connect();
 }
 return {connect,renew,status,armProbe:()=>probe.arm(phase==='connected'),probeReport:()=>probe.snapshot(),probeReceipt:()=>probe.receipt(),receiptStatus:()=>observationSigner?.publicInfo()??null,qr:()=>({qr:status().qr_available?qr:null}),restore:()=>(auth.state.creds.me?.id||auth.state.creds.registered)?connect():status(),close};
}
