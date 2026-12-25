import WebSocket, { WebSocketServer } from "ws";
import {wsArcjet} from '../arcjet.js'

function sendJson(socket,payload){
  if(socket.readyState!==WebSocket.OPEN)return;
  socket.send(JSON.stringify(payload));
}
function broadCast(wss,payload){
  for(const client of wss.clients){
    if(client.readyState!=WebSocket.OPEN)return;
    client.send(JSON.stringify(payload));
  }
}

export function  attachWebSocketServer(Server){
 const wss= new WebSocketServer({ server:Server , path:"/ws",maxPayload : 1024*1024});
 wss.on('connection',async(socket,req)=>{
   if(wsArcjet){
    try{const decision = await wsArcjet.protect(req);
        if(decision.isDenied()){
          const code= (decision.reason.isRateLimit())?1013:1008;
          const reason=(decision.reason.isRateLimit())?'Rate Limit Exceeded':'Access Denied';
          socket.close(code,reason);
          return ;
        }
    }
    catch(e){
      console.error('error in security method',e);
      socket.close(1011,'error occur in webSecurity Method');
      return;
    }
    
   }





    socket.isAlive=true;
    socket.on('pong',()=>{socket.isAlive=true;})

     sendJson(socket,{type:'welcome'});

     socket.on('error',console.error);
 })
 function broadCastMatchCreated(Match){
  broadCast(wss,{type : 'Match Created' , data:Match});
 }
 return {broadCastMatchCreated}
}