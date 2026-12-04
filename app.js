(() => {
"use strict";
const $=id=>document.getElementById(id);
const form=$("chatForm"),input=$("prompt"),sendBtn=$("sendBtn"),messagesEl=$("messages"),welcome=$("welcome"),chatArea=$("chatArea"),toastEl=$("toast");
let history=[],busy=false,toastTimer,voiceReplies=false,recognition=null;
function toast(message){toastEl.textContent=message;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),2400)}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
function formatText(text){return escapeHtml(text).replace(/```([\s\S]*?)```/g,(_,code)=>`<pre><code>${code.trim()}</code></pre>`).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\n/g,"<br>")}
function addMessage(role,content,typing=false){
 welcome.hidden=true;
 const item=document.createElement("article");item.className=`message ${role}`;
 const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=role==="user"?"T":"✳";
 const bubble=document.createElement("div");bubble.className="bubble";
 if(typing){bubble.innerHTML='<div class="typing" aria-label="TANISHK AI is thinking"><i></i><i></i><i></i></div>';item.dataset.typing="true"}else bubble.innerHTML=formatText(content);
 item.append(avatar,bubble);messagesEl.append(item);chatArea.scrollTop=chatArea.scrollHeight;return item
}
function resetChat(){if(busy)return;history=[];messagesEl.replaceChildren();welcome.hidden=false;input.focus()}
async function sendMessage(text){
 const clean=String(text||"").trim();if(!clean||busy)return;
 busy=true;sendBtn.disabled=true;input.value="";input.style.height="auto";
 addMessage("user",clean);history.push({role:"user",content:clean});
 const pending=addMessage("assistant","",true);
 try{
  const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history.slice(-20)})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||`Request failed (${response.status})`);
  if(typeof data.reply!=="string"||!data.reply.trim())throw new Error("AI returned an empty reply. Please try again.");
  history.push({role:"assistant",content:data.reply});pending.remove();addMessage("assistant",data.reply);if(voiceReplies&&"speechSynthesis" in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(data.reply));}
 }catch(error){
  pending.remove();const message=error instanceof TypeError?"Could not connect. Check your deployment and try again.":error.message;
  addMessage("assistant",`⚠️ ${message}`);toast("Message could not be completed");
 }finally{busy=false;sendBtn.disabled=false;input.focus()}
}
form.addEventListener("submit",event=>{event.preventDefault();sendMessage(input.value)});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=`${Math.min(input.scrollHeight,140)}px`});
input.addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();form.requestSubmit()}});
$("newChat").addEventListener("click",resetChat);
$("clearHistory").addEventListener("click",()=>{resetChat();toast("Conversation cleared")});
document.querySelectorAll(".suggestion").forEach(button=>button.addEventListener("click",()=>sendMessage(button.dataset.prompt||"")));
$("themeToggle").addEventListener("click",()=>document.body.classList.toggle("light"));
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.addEventListener("click",event=>{if(innerWidth<=760&&!event.target.closest("#sidebar")&&!event.target.closest("#menuToggle"))$("sidebar").classList.remove("open")});

// Browser-native voice input and spoken AI replies.
const micBtn=$("micBtn"),voiceToggle=$("voiceToggle"),imageBtn=$("imageBtn");
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SpeechRecognition){recognition=new SpeechRecognition();recognition.lang="en-IN";recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onresult=event=>{input.value=(input.value+" "+event.results[0][0].transcript).trim();input.dispatchEvent(new Event("input"));input.focus()};recognition.onerror=()=>toast("Voice input could not start. Check microphone permission.");recognition.onend=()=>micBtn.classList.remove("active");micBtn.addEventListener("click",()=>{try{recognition.start();micBtn.classList.add("active")}catch{toast("Voice input is already listening")}})}else{micBtn.addEventListener("click",()=>toast("Voice input is not supported in this browser. Try Chrome or Edge."))}
voiceToggle.addEventListener("click",()=>{voiceReplies=!voiceReplies;voiceToggle.classList.toggle("active",voiceReplies);voiceToggle.title=voiceReplies?"Voice replies on":"Voice replies off";if(!voiceReplies&&"speechSynthesis" in window)speechSynthesis.cancel();toast(voiceReplies?"Voice replies enabled":"Voice replies disabled")});
imageBtn.addEventListener("click",async()=>{const prompt= input.value.trim();if(!prompt){toast("Type an image description first");input.focus();return}imageBtn.disabled=true;imageBtn.classList.add("active");addMessage("user","Create an image: "+prompt);const pending=addMessage("assistant","",true);try{const response=await fetch("/api/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});if(!response.ok){const err=await response.json().catch(()=>({}));throw new Error(err.error||`Image request failed (${response.status})`)}const blob=await response.blob();const url=URL.createObjectURL(blob);pending.remove();const item=document.createElement("article");item.className="message assistant";const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent="✳";const bubble=document.createElement("div");bubble.className="bubble";const caption=document.createElement("div");caption.className="image-prompt";caption.textContent="Generated image · "+prompt;const img=document.createElement("img");img.className="image-result";img.alt="AI generated image";img.src=url;bubble.append(caption,img);item.append(avatar,bubble);messagesEl.append(item);chatArea.scrollTop=chatArea.scrollHeight;input.value="";input.style.height="auto"}catch(error){pending.remove();addMessage("assistant","⚠️ "+error.message);toast("Image could not be generated")}finally{imageBtn.disabled=false;imageBtn.classList.remove("active")}});

})();