import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Paper reduces redundant Durable Object snapshots without breaking 5-second health timeout',()=>{
 const java=source('cross-voice/paper/src/main/java/id/sscircle/voice/CrossVoicePlugin.java');
 const config=source('cross-voice/paper/src/main/resources/config.yml');
 assert.match(java,/optimization\.snapshot-check-ticks",10/);
 assert.match(java,/optimization\.snapshot-heartbeat-ms",2000/);
 assert.match(java,/long heartbeat=Math\.max\(1000,Math\.min\(3500,/);
 assert.match(java,/!payload\.equals\(lastSnapshotPayload\)\|\|clock-lastSnapshotSentAt>=heartbeat/);
 assert.match(java,/!cfgPayload\.equals\(lastConfigPayload\)/);
 assert.match(java,/Math\.round\(loc\.getX\(\)\*10\.0d\)\/10\.0d/);
 assert.match(java,/lastSnapshotPayload="";lastConfigPayload="";lastSnapshotSentAt=0/);
 assert.match(java,/if\(!Bukkit\.isPrimaryThread\(\)\)/);
 assert.match(config,/snapshot-check-ticks: 10/);
 assert.match(config,/snapshot-heartbeat-ms: 2000/);
 assert.doesNotMatch(java,/runTaskTimer\(this,this::snapshot,30,5L\)/);
});

test('Java to Bedrock voice avoids pointless encoding and uses supported 4-frame batches',()=>{
 const java=source('cross-voice/paper/src/main/java/id/sscircle/voice/CrossVoicePlugin.java');
 const worker=source('cross-voice/cloudflare/src/index.mjs');
 assert.match(java,/socket==null\|\|webConnected\.isEmpty\(\)/);
 assert.match(java,/batch\.frames\.size\(\)>=4/);
 assert.match(java,/\.created>=80/);
 assert.match(worker,/MAX_FRAMES=4/);
 assert.match(worker,/if\(!Array\.isArray\(list\)\|\|list\.length<1\|\|list\.length>MAX_FRAMES\)/);
 assert.match(java,/if\(bedrock\(id\)\)return/);
});

test('Web and Android batch four real PCM frames, flushing unfinished speech',()=>{
 const web=source('voice.js');
 const android=source('cross-voice/mobile/android/app/src/main/java/id/sscircle/voice/app/VoiceAudioEngine.java');
 const page=source('voice.html');
 assert.match(web,/if\(pendingMic\.length>=4\)\{flushMic\(\);return;\}/);
 assert.match(web,/micFlushTimer=setTimeout\(\(\)=>\{micFlushTimer=null;flushMic\(\);\},85\)/);
 assert.match(android,/new ArrayList<>\(4\)/);
 assert.match(android,/if \(pending\.size\(\) >= 4\) flushCapture\(pending\)/);
 assert.match(android,/if \(hangover == 0\) \{[\s\S]*?flushCapture\(pending\);/);
 assert.match(page,/https:\/\/voice\.byterider\.xyz\//);
});

test('Gateway reconnect retry is bounded during Free tier quota exhaustion',()=>{
 const java=source('cross-voice/paper/src/main/java/id/sscircle/voice/CrossVoicePlugin.java');
 assert.match(java,/nextConnectAttemptAt/);
 assert.match(java,/Math\.min\(60000L,5000L\*\(1L<</);
 assert.match(java,/current\.isInputClosed\(\)\|\|current\.isOutputClosed\(\)/);
 assert.match(java,/Gateway WebSocket gagal/);
});
