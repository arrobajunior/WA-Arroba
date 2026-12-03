import {runPeer} from '../automation/peer-runtime.mjs';
runPeer().catch(()=>{process.stderr.write('PEER_START_REFUSED\n');process.exitCode=1;});
