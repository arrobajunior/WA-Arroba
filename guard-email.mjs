import nodemailer from 'nodemailer';
import {smtpReady} from './alert-email.mjs';
export function guardMessage({to,kind,details={},publicUrl}){
 const titles={detected:'Queda coletiva detectada',recovered:'Conexões recuperadas',stopped:'Recuperação interrompida: ação necessária',unavailable:'Aplicação indisponível',available:'Aplicação disponível novamente'};
 const labels={affected:'Instâncias afetadas',total:'Instâncias monitoradas',recovered:'Instâncias recuperadas',classification:'Diagnóstico',reason:'Motivo',version:'Versão do protocolo'};
 const title=titles[kind]||'Proteção de conexões',facts=Object.entries(details).filter(([k])=>['affected','total','recovered','classification','reason','version'].includes(k)).map(([k,v])=>`${labels[k]}: ${Array.isArray(v)?v.join('.'):v}`).join('\n');
 const text=`MF WhatsAPI\n${title}\n\n${facts}\n\n${publicUrl||''}\nRegistro automático. Autenticação não substitui a confirmação de entrega das mensagens.`;
 const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return {from:{name:'MF WhatsAPI',address:'contato@mfrural.com.br'},to,subject:`[PROTEÇÃO] ${title}`,text,html:`<html lang="pt-BR"><body style="background:#f4f7f6;font:16px Arial;color:#17372f;padding:24px"><main style="max-width:620px;margin:auto;background:white;padding:28px;border-top:6px solid ${kind==='recovered'||kind==='available'?'#12846d':'#dc2626'}"><h1>${escape(title)}</h1><pre style="white-space:pre-wrap">${escape(facts)}</pre><p><a href="${escape(publicUrl||'')}">Abrir o painel</a></p><p>Registro automático da proteção de conexões.</p></main></body></html>`};
}
export async function sendGuardEmail(input,{createTransport=nodemailer.createTransport}={}){
 if(!smtpReady())throw Error('SMTP_NOT_CONFIGURED');const transport=createTransport({host:'email-smtp.us-east-1.amazonaws.com',port:587,secure:false,requireTLS:true,auth:{user:process.env.SES_SMTP_USER,pass:process.env.SES_SMTP_PASS},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000,disableFileAccess:true,disableUrlAccess:true});
 try{const info=await transport.sendMail(guardMessage(input));if(info.rejected?.length)throw Error('EMAIL_REJECTED');}finally{transport.close?.();}
}
