import {main} from '../automation/access-runtime.mjs';
main().catch(()=>{process.stderr.write('Inicialização do WA-Reparo recusada. Verifique o contexto HOMOLOG, a flag desativada e o volume de auditoria.\n');process.exitCode=1;});
