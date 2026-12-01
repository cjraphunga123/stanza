import "./style.css";
import { Document, Packer, Paragraph, TextRun } from "docx";

const root = document.querySelector("#root");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const langs = [
  ["English (South Africa)","en-ZA"],["English (UK)","en-GB"],["English (US)","en-US"],
  ["Sepedi","nso-ZA"],["isiZulu","zu-ZA"],["isiXhosa","xh-ZA"],["Afrikaans","af-ZA"],
  ["Setswana","tn-ZA"],["Sesotho","st-ZA"]
];
let recognition = null, listening = false, finalText = "", interimText = "";
let selectedLang = "en-ZA";
root.innerHTML = `
<header><div class="brand"><div class="logo">V</div><div><b>VoiceType Word</b><small>Speak. Write. Create.</small></div></div><span class="pill">FREE • STARTER</span></header>
<main><section class="hero"><div><p class="eyebrow">YOUR VOICE, YOUR DOCUMENT</p><h1>Turn speech into<br><em>beautiful writing.</em></h1><p class="sub">Dictate naturally, edit your words and export a Word document in seconds.</p></div><div class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></section>
<section class="workspace">
<div class="toolbar"><div><b>New document</b><small id="wordCount">0 words · 0 characters</small></div><button id="clear" class="ghost">Clear</button></div>
<textarea id="document" placeholder="Your words will appear here. You can also type and edit them…"></textarea>
<div class="controls"><label>Dictation language<select id="language"></select></label><div class="actions"><button id="copy" class="secondary">Copy text</button><button id="export" class="secondary">Export .docx</button></div></div>
<div class="mic-area"><button id="mic" class="mic" aria-label="Start voice typing"><span>🎙</span></button><b id="status">Tap the microphone to start</b><small id="hint">Allow microphone access when your browser asks.</small></div>
<div class="notice" id="notice">Voice recognition availability depends on your browser and language. Unsupported languages can still be typed and pasted into the document.</div>
</section>
<section class="features"><article><span>01</span><b>Speak naturally</b><p>Live speech-to-text with automatic sentence punctuation where supported.</p></article><article><span>02</span><b>Stay in control</b><p>Pause, edit, copy, clear and continue your document whenever you like.</p></article><article><span>03</span><b>Export to Word</b><p>Download an editable .docx file to open in Microsoft Word or compatible apps.</p></article></section>
<footer>VoiceType Word · Free starter edition <span>Premium features coming later</span></footer></main>`;
const editor = document.querySelector("#document"), language = document.querySelector("#language");
langs.forEach(([label,value])=>{const o=document.createElement("option");o.textContent=label;o.value=value;language.append(o)});
language.value=selectedLang;
function updateCount(){const t=editor.value.trim();document.querySelector("#wordCount").textContent=(t?t.split(/\s+/).length:0)+" words · "+editor.value.length+" characters"}
editor.addEventListener("input",updateCount);
function setStatus(s,h){document.querySelector("#status").textContent=s;document.querySelector("#hint").textContent=h}
function stop(){if(recognition){recognition.stop();recognition=null}listening=false;document.querySelector("#mic").classList.remove("recording");document.querySelector("#mic").innerHTML="<span>🎙</span>";setStatus("Dictation paused","Tap the microphone to continue.");}
function start(){
 if(!SpeechRecognition){setStatus("Voice recognition unavailable","Try the latest Chrome or Edge browser. You can still type or paste text.");return}
 selectedLang=language.value;
 recognition=new SpeechRecognition();recognition.lang=selectedLang;recognition.continuous=true;recognition.interimResults=true;
 recognition.onstart=()=>{listening=true;document.querySelector("#mic").classList.add("recording");document.querySelector("#mic").innerHTML="<span>■</span>";setStatus("Listening… speak now","Tap the button again to pause dictation.")};
 recognition.onresult=(event)=>{interimText="";for(let i=event.resultIndex;i<event.results.length;i++){const phrase=event.results[i][0].transcript;if(event.results[i].isFinal)finalText+=phrase.trim()+" ";else interimText+=phrase}const base=editor.dataset.base||editor.value;editor.value=base+finalText+(interimText?" "+interimText:"");updateCount()};
 recognition.onerror=(e)=>{setStatus("Recognition issue: "+e.error,"Check microphone permission and internet connection, then try again.")};
 recognition.onend=()=>{if(listening){recognition=null;start();return}recognition=null};
 editor.addEventListener("input",()=>{if(!listening){finalText="";interimText="";editor.dataset.base=editor.value}},{once:true});
}
document.querySelector("#mic").onclick=()=>{if(listening){listening=false;if(recognition)recognition.stop();document.querySelector("#mic").classList.remove("recording");document.querySelector("#mic").innerHTML="<span>🎙</span>";setStatus("Dictation paused","Tap the microphone to continue.");}else{finalText="";interimText="";editor.dataset.base=editor.value;start()}};
language.onchange=()=>{if(listening){stop();setStatus("Language changed","Tap the microphone to continue in the selected language.")}};
document.querySelector("#clear").onclick=()=>{stop();editor.value="";editor.dataset.base="";finalText="";updateCount();setStatus("Document cleared","Tap the microphone to start again.")};
document.querySelector("#copy").onclick=async()=>{try{await navigator.clipboard.writeText(editor.value);setStatus("Text copied","Paste it into Microsoft Word or another app.")}catch{setStatus("Copy not available","Select the text and copy it manually.")}};
document.querySelector("#export").onclick=async()=>{const text=editor.value;const paragraphs=text.split(/\n+/).map(line=>new Paragraph({children:[new TextRun(line)]}));const doc=new Document({sections:[{children:paragraphs.length?paragraphs:[new Paragraph("")]}]});const blob=await Packer.toBlob(doc);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="VoiceType-Document.docx";a.click();URL.revokeObjectURL(url);setStatus("Word document exported","Open VoiceType-Document.docx in Microsoft Word.")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
