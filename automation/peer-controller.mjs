import makeWASocket,{Browsers} from '@whiskeysockets/baileys';
import pino from 'pino';
import QRCode from 'qrcode';
export function createPeerController({auth,phone,revision,version,socketFactory=makeWASocket,qrImage=qr=>QRCode.toDataURL(qr,{width:320,margin:2}),now=Date.now,setTimer=setTimeout,clearTimer=clearTimeout,onState=()=>{},onFatal=()=>{}}={}){
 if(!auth||!/^\d{6,20}$/.test(phone||'')||!/^[a-f0-9]{40}$/.test(revision||'')||!Array.isArray(version)||version.length!==3)throw Error('PEER_CONFIG_INVALID');
 let socket,phase='idle',code=0,qr=null,qrUntil=0,generation=0,qrGeneration=0,stopped=false,retries=0,timer;
 const status=()=>({mode:'pairing_only',state:phase,revision,phone_suffix:phone.slice(-4),qr_available:phase==='qr'&&qr!==null&&now()<qrUntil,code});
 const change=(next,errorCode=0)=>{phase=next;code=Number.isInteger(errorCode)&&errorCode>=0&&errorCode<=999?errorCode:0;if(next!=='qr'){qr=null;qrUntil=0;}onState({state:phase,code});};
 const fatal=()=>{if(stopped)return;change('blocked');void close().catch(()=>{}).then(onFatal);};
 function connect(){
  if(stopped||phase==='logged_out'||phase==='blocked')throw Error('PEER_REVIEW_REQUIRED');
  if(socket||timer)return status();const own=++generation;change('connecting');
  socket=socketFactory({auth:auth.state,version:[...version],logger:pino({level:'silent'}),browser:Browsers.ubuntu('Chrome'),markOnlineOnConnect:false,syncFullHistory:false,shouldSyncHistoryMessage:()=>false,connectTimeoutMs:30000,defaultQueryTimeoutMs:30000});const current=socket;
  current.ev.on('creds.update',()=>{if(!stopped&&own===generation)auth.save().catch(fatal);});
  current.ev.on('connection.update',update=>{if(stopped||own!==generation)return;
   if(update.qr){const sequence=++qrGeneration;qr=null;change('qr');qrUntil=now()+45000;void Promise.resolve(qrImage(update.qr)).then(image=>{if(!stopped&&own===generation&&sequence===qrGeneration&&phase==='qr'&&now()<qrUntil)qr=image;}).catch(fatal);}
   if(update.connection==='open'){
    const number=String(current.user?.id||'').split('@')[0].split(':')[0];
    if(number!==phone){change('blocked');generation++;socket=null;current.end(Error('PEER_NUMBER_MISMATCH'));return;}
    retries=0;change('connected');
   }
   if(update.connection==='close'){
    socket=null;const cause=update.lastDisconnect?.error?.output?.statusCode;
    if(cause===401||cause===440){change('logged_out',cause);return;}
    change('disconnected',cause);if(++retries<=3){timer=setTimer(()=>{timer=null;try{connect();}catch{fatal();}},Math.min(8000,2000*retries));timer?.unref?.();}
   }
  });return status();
 }
 async function close(){if(stopped)return;stopped=true;clearTimer(timer);timer=null;generation++;const current=socket;socket=null;qr=null;current?.end(Error('PEER_SHUTDOWN'));await auth.close();}
 return {connect,status,qr:()=>({qr:status().qr_available?qr:null}),restore:()=>auth.state.creds.registered?connect():status(),close};
}
