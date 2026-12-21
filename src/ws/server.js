import WebSocket, { WebSocketServer } from "ws";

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

export function attachWebSocketServer(Server){
 const wss= new WebSocketServer({ server:Server , path:"/ws",maxPayload : 1024*1024});
 wss.on('connection',(socket)=>{
     sendJson(socket,{type:'welcome'});

     socket.on('error',console.error);
 })
 function broadCastMatchCreated(Match){
  broadCast(wss,{type : 'Match Created' , data:Match});
 }
 return {broadCastMatchCreated}
}