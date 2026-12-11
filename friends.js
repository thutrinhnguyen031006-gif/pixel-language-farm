/* Friend lists stay on this device. WebRTC carries a two-player session. */
function readLocal(key,fallback) {
  try {return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}
}
function writeLocal(key,value) {
  try {localStorage.setItem(key,JSON.stringify(value));}catch{}
}
function validProfile(profile) {
  return profile && typeof profile.name==='string' && profile.name.trim().length>0
    && profile.name.length<=24 && typeof profile.id==='string' && /^[a-f0-9]{16}$/.test(profile.id);
}
const savedProfile=readLocal('lang-mam-profile',null);
const profile=validProfile(savedProfile)?savedProfile:{
  id:[...crypto.getRandomValues(new Uint8Array(8))].map(byte=>byte.toString(16).padStart(2,'0')).join(''),name:'Người chơi'
};
writeLocal('lang-mam-profile',profile);
const savedFriends=readLocal('lang-mam-friends',[]);
let friends=Array.isArray(savedFriends)?savedFriends.filter(validProfile).slice(0,60):[];
let session=null;
let incomingInvite=null;
let friendActor=null;
let remotePosition=null;
let lastPositionSent='';
let lastSync=0;
let friendStatus='';
const invitePrefix='lam1.';

function packCode(value) {
  const data=new TextEncoder().encode(JSON.stringify(value));
  return invitePrefix+btoa(String.fromCharCode(...data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function readCode(input) {
  const code=input.trim().split('#').at(-1);
  if(!code.startsWith(invitePrefix)||code.length>26000)throw Error('Mã Làng Mầm không hợp lệ.');
  const plain=code.slice(invitePrefix.length).replaceAll('-','+').replaceAll('_','/');
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(plain),character=>character.charCodeAt(0))));
}
function getSignal(input,expectedKind) {
  const data=readCode(input);
  if(data.kind!==expectedKind||!validProfile(data.profile)||data.profile.id===profile.id
    ||data.description?.type!==expectedKind||typeof data.description.sdp!=='string'){
    throw Error(expectedKind==='offer'?'Link mời không hợp lệ hoặc là link của mày.':'Cần mã phản hồi của người được mời.');
  }
  return data;
}
function rememberFriend(friend) {
  if(!validProfile(friend)||friend.id===profile.id)return false;
  friends=[{id:friend.id,name:friend.name.trim()},...friends.filter(item=>item.id!==friend.id)].slice(0,60);
  writeLocal('lang-mam-friends',friends);
  return true;
}
function clearFriendActor() {
  friendActor?.sprite.remove();
  friendActor?.label.remove();
  friendActor=null;remotePosition=null;
}
function disconnectFriend() {
  resetTownDuo();
  const current=session;
  session=null;
  current?.channel?.close();
  current?.peer.close();
  lastPositionSent='';
  clearFriendActor();
}
function setFriendStatus(text) {
  friendStatus=text;
  const status=find('friend-status');
  if(status)status.textContent=text;
}
function newFriendSession(role) {
  if(!window.RTCPeerConnection)throw Error('Trình duyệt này không mở được phòng bạn bè.');
  disconnectFriend();
  const peer=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  const current={peer,role,channel:null,remote:null,code:'',joined:false};
  session=current;
  peer.onconnectionstatechange=()=>{
    if(session!==current)return;
    if(['failed','closed'].includes(peer.connectionState)){
      disconnectFriend();
      setFriendStatus('Phòng đã ngắt. Hãy tạo lời mời mới. Nếu vẫn lỗi, thử cùng một mạng Wi-Fi.');
      refreshFriends();
    }else if(peer.connectionState==='disconnected'){
      clearFriendActor();
      setFriendStatus('Mất kết nối tạm thời. Đang chờ bạn quay lại.');
    }else if(peer.connectionState==='connected'&&current.joined){
      setFriendStatus('Đang chơi cùng '+current.remote.name+'.');
      lastPositionSent='';
    }
  };
  return current;
}
function useFriendChannel(current,channel) {
  current.channel=channel;
  channel.onopen=()=>{
    if(session!==current)return;
    current.joined=true;
    if(current.remote)rememberFriend(current.remote);
    channel.send(JSON.stringify({type:'hello',profile}));
    setFriendStatus('Đang chơi cùng '+(current.remote?.name??'bạn')+'.');
    refreshFriends();
  };
  channel.onclose=()=>{
    if(session!==current)return;
    disconnectFriend();
    setFriendStatus('Bạn đã rời phòng.');
    refreshFriends();
  };
  channel.onmessage=event=>{
    if(session!==current||typeof event.data!=='string'||event.data.length>1000)return;
    let packet;
    try {packet=JSON.parse(event.data);}catch{return;}
    if(!packet||typeof packet!=='object')return;
    if(['duo-state','duo-answer','duo-retry'].includes(packet.type)){receiveTownDuo(packet);return;}
    if(packet.type==='hello' && validProfile(packet.profile) && packet.profile.id===current.remote?.id){
      current.remote={id:packet.profile.id,name:packet.profile.name.trim()};
      rememberFriend(current.remote);
      setFriendStatus('Đang chơi cùng '+current.remote.name+'.');
      return;
    }
    if(packet.type!=='position'||!current.remote||!decodeLook(packet.look)
      ||!Object.hasOwn(vectors,packet.direction)
      ||!Number.isInteger(packet.frame)||packet.frame<0||packet.frame>3
      ||!Number.isFinite(packet.x)||!Number.isFinite(packet.y)||packet.x<townBounds.left||packet.x>townBounds.right||packet.y<townBounds.top||packet.y>townBounds.bottom
      ||(packet.scene!=='village'&&!Object.hasOwn(allVillageRooms,packet.scene)))return;
    remotePosition=packet;
  };
}
async function gatherSignal(current,makeDescription) {
  await current.peer.setLocalDescription(await makeDescription());
  if(current.peer.iceGatheringState!=='complete'){
    await new Promise(resolve=>{
      let timer;
      function finish(){
        clearTimeout(timer);
        current.peer.removeEventListener('icegatheringstatechange',onChange);
        resolve();
      }
      function onChange(){if(current.peer.iceGatheringState==='complete')finish();}
      timer=setTimeout(finish,4800);
      current.peer.addEventListener('icegatheringstatechange',onChange);
      onChange();
    });
  }
  if(session!==current)throw Error('Lời mời này đã đóng.');
  const {type,sdp}=current.peer.localDescription;
  return packCode({kind:type,profile,description:{type,sdp}});
}
async function makeInvite() {
  const current=newFriendSession('host');
  try {
    useFriendChannel(current,current.peer.createDataChannel('lang-mam'));
    const code=await gatherSignal(current,()=>current.peer.createOffer());
    const url=new URL(location.href);
    url.hash=code;
    current.code=url.toString();
    setFriendStatus('Gửi link cho bạn rồi dán mã phản hồi bạn gửi lại.');
  }catch(error){
    if(session===current)disconnectFriend();
    throw error;
  }
}
async function acceptInvite(invite) {
  const current=newFriendSession('guest');
  try {
    current.remote=invite.profile;
    current.peer.ondatachannel=event=>useFriendChannel(current,event.channel);
    await current.peer.setRemoteDescription(invite.description);
    current.code=await gatherSignal(current,()=>current.peer.createAnswer());
    incomingInvite=null;
    setFriendStatus('Gửi mã phản hồi cho '+invite.profile.name+' để hai người vào phòng.');
  }catch(error){
    if(session===current)disconnectFriend();
    throw error;
  }
}
async function applyAnswer(value) {
  if(session?.role!=='host'||session.joined)throw Error('Hãy tạo một lời mời trước.');
  const answer=getSignal(value,'answer');
  session.remote=answer.profile;
  await session.peer.setRemoteDescription(answer.description);
  setFriendStatus('Đang kết nối hai người chơi…');
}
function syncFriendPosition(now) {
  if(!session?.joined)return;
  const channel=session.channel;
  const scene=roomId??'village';
  if(channel?.readyState==='open'&&now-lastSync>=110){
    lastSync=now;
    const data=JSON.stringify({type:'position',x:Math.round(player.x),y:Math.round(player.y),
      look:encodeLook(state.look),frame:player.frame,direction:player.direction,scene});
    if(data!==lastPositionSent&&channel.bufferedAmount<4000){channel.send(data);lastPositionSent=data;}
  }
  if(!remotePosition||remotePosition.scene!==scene){
    if(friendActor){friendActor.sprite.hidden=true;friendActor.label.hidden=true;}
    return;
  }
  if(!friendActor){friendActor=addActor(session.remote.name);friendActor.label.classList.add('friend-name');}
  const {look,direction,frame,x,y}=remotePosition;
  const pose=look+direction+frame;
  if(pose!==friendActor.pose){
    if(friendActor.lookCode!==look){friendActor.look=decodeLook(look);friendActor.lookCode=look;}
    personSprite(friendActor.sprite,friendActor.look,direction,frame);
    friendActor.pose=pose;
  }
  friendActor.label.textContent=session.remote.name;
  friendActor.sprite.hidden=false;friendActor.label.hidden=false;
  setActorPosition(friendActor,x,y);
}
function refreshFriends() {
  if(dialog.open&&view==='friends')friendsView();
}
function friendField(label,value='',readOnly=false) {
  const wrapper=document.createElement('label');
  wrapper.className='friend-field';
  wrapper.textContent=label;
  const input=document.createElement('input');
  input.type='text';input.value=value;input.readOnly=readOnly;
  if(!readOnly)input.autocomplete='off';
  wrapper.append(input);
  content.append(wrapper);
  return input;
}
function copyFriendField(input,label) {
  content.append(action(label,async()=>{
    input.focus();input.select();
    try {
      await navigator.clipboard.writeText(input.value);
      setFriendStatus('Đã sao chép.');
    }catch{setFriendStatus('Mã đã được chọn. Dùng menu Sao chép của trình duyệt.');}
  },'small'));
}
function friendAction(label,operation) {
  const button=action(label,async()=>{
    button.disabled=true;
    try {await operation();refreshFriends();}
    catch(error){setFriendStatus(error instanceof DOMException?'Không kết nối được. Kiểm tra mã hoặc tạo lời mời mới.':error.message);}
    finally{button.disabled=false;}
  },'small');
  content.append(button);
  return button;
}
function friendsView() {
  panel('Bạn bè','Phòng hai người. Hai nhân vật sẽ thấy nhau khi ở cùng khu.');
  const status=group('friend-status');
  status.id='friend-status';status.setAttribute('role','status');
  status.textContent=friendStatus;
  if(incomingInvite){
    const invite=incomingInvite;
    friendAction('Nhận lời mời của '+invite.profile.name,()=>acceptInvite(invite));
  }
  if(session?.joined){
    content.append(action('Chơi hội thoại hai người',()=>openView('townDuo')));
    friendAction('Rời phòng',()=>{disconnectFriend();setFriendStatus('Đã rời phòng.');});
  }else if(session?.code){
    if(session.role==='host'){
      copyFriendField(friendField('Link mời',session.code,true),'Sao chép link mời');
      const answer=friendField('Mã phản hồi của bạn');
      friendAction('Kết nối',()=>applyAnswer(answer.value));
    }else{
      copyFriendField(friendField('Mã phản hồi',session.code,true),'Sao chép mã phản hồi');
    }
    friendAction('Hủy phòng',()=>{disconnectFriend();setFriendStatus('Đã hủy phòng.');});
  }else if(!incomingInvite){
    friendAction('Tạo link mời',makeInvite);
    const link=friendField('Link mời đã nhận');
    friendAction('Mở lời mời',()=>{
      incomingInvite=getSignal(link.value,'offer');
      setFriendStatus('Nhận lời mời để tạo mã phản hồi.');
    });
  }
  const heading=document.createElement('h3');
  heading.textContent='Danh sách bạn bè';
  content.append(heading);
  const list=group('friend-list');
  if(!friends.length)list.textContent='Chưa có bạn. Kết nối một phòng hoặc thêm bằng mã bạn bè.';
  for(const friend of friends){
    const row=document.createElement('div');
    const name=document.createElement('strong');
    name.textContent=friend.name;
    row.append(name,action('Xóa',()=>{
      friends=friends.filter(item=>item.id!==friend.id);
      writeLocal('lang-mam-friends',friends);friendsView();
    },'small'));
    list.append(row);
  }
  const name=friendField('Tên hiển thị',profile.name);
  name.maxLength=24;
  friendAction('Lưu tên',()=>{
    if(!name.value.trim())throw Error('Nhập tên hiển thị trước khi lưu.');
    profile.name=name.value.trim();
    writeLocal('lang-mam-profile',profile);
    if(session?.channel?.readyState==='open')session.channel.send(JSON.stringify({type:'hello',profile}));
    setFriendStatus('Đã lưu tên hiển thị.');
  });
  copyFriendField(friendField('Mã bạn bè của mày',packCode({kind:'friend',profile}),true),'Sao chép mã bạn bè');
  const friendCode=friendField('Mã của người muốn kết bạn');
  friendAction('Thêm bạn',()=>{
    const data=readCode(friendCode.value);
    if(data.kind!=='friend'||!rememberFriend(data.profile))throw Error('Cần mã bạn bè của một người chơi khác.');
    setFriendStatus('Đã thêm '+data.profile.name+'.');
  });
}
function readInviteLink() {
  if(!location.hash.startsWith('#'+invitePrefix))return;
  try{
    incomingInvite=getSignal(location.hash,'offer');
    history.replaceState(null,'',location.pathname+location.search);
    setFriendStatus('Có lời mời vào chơi.');
    openView('friends');
  }catch{message('Link mời không hợp lệ.');}
}

window.addEventListener('hashchange',readInviteLink);
readInviteLink();
