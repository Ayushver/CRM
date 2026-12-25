import { useMemo, useState, type ReactNode } from 'react';
import { LayoutDashboard, Users, PhoneCall, CalendarClock, ChartNoAxesCombined, Settings, Search, Plus, LogOut, ShieldCheck, UserRound, Clock3, Flame, MessageCircle, FileUp, CheckCircle2, XCircle, Timer, ArrowUpRight, Paperclip, Activity } from 'lucide-react';
import { api } from './lib/api';
type Role='admin'|'salesman';
type Lead={id:number;name:string;company:string;phone:string;status:'Hot'|'Warm'|'Cold';owner:string;last:string};
const initialLeads:Lead[]=[
{id:1,name:'Rahul Sharma',company:'Sharma Traders',phone:'+91 98765 43210',status:'Hot',owner:'Amit',last:'10 min ago'},
{id:2,name:'Priya Patel',company:'Patel Enterprises',phone:'+91 98765 12340',status:'Warm',owner:'Neha',last:'1 hour ago'},
{id:3,name:'Mohit Verma',company:'Verma Solutions',phone:'+91 99887 76655',status:'Cold',owner:'Amit',last:'Yesterday'},
{id:4,name:'Sneha Jain',company:'Jain Retail',phone:'+91 91234 56780',status:'Hot',owner:'Rohit',last:'Yesterday'}];
const salesmen=['Amit','Neha','Rohit'];
export default function App(){
const [role,setRole]=useState<Role>(()=>location.pathname.startsWith('/salesman')?'salesman':'admin');
const [tab,setTab]=useState('Overview');
const [leads,setLeads]=useState<Lead[]>(initialLeads);
const [csvRows,setCsvRows]=useState<Lead[]>([]);
const [uploadName,setUploadName]=useState('');
const [uploadError,setUploadError]=useState('');
const [notice,setNotice]=useState('Demo mode · database not connected');
const isAdmin=role==='admin';
const visible=useMemo(()=>leads.filter(l=>!isAdmin&&l.owner==='Amit'),[leads,isAdmin]);
const changeRole=(next:Role)=>{setRole(next);setTab('Overview');history.replaceState({},'',next==='admin'?'/admin':'/salesman');};
const parseCsv=(text:string):Lead[]=>{
 const lines=text.replace(/^\\uFEFF/,'').split(/\\r?\\n/).filter(line=>line.trim());
 if(lines.length<2)throw new Error('शीट में header और कम-से-कम एक lead होनी चाहिए।');
 const cells=(line:string)=>{const out:string[]=[];let value='';let quoted=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'&&line[i+1]==='"'&&quoted){value+='"';i++;}else if(ch==='"'){quoted=!quoted;}else if(ch===','&&!quoted){out.push(value.trim());value='';}else value+=ch;}out.push(value.trim());return out;};
 const headers=cells(lines[0]).map(v=>v.toLowerCase().replace(/[ _-]/g,''));
 const phoneIndex=headers.findIndex(v=>['phone','mobile','mobilenumber','phonenumber','contact','number'].includes(v));
 const nameIndex=headers.findIndex(v=>['name','fullname','customername','leadname'].includes(v));
 const companyIndex=headers.findIndex(v=>['company','business','organisation','organization'].includes(v));
 if(phoneIndex<0)throw new Error('शीट में Phone या Mobile नाम का column जरूरी है।');
 return lines.slice(1).map((line,i)=>{const row=cells(line);const phone=row[phoneIndex]||'';return {id:Date.now()+i,name:(nameIndex>=0?row[nameIndex]:'')||'New lead',company:companyIndex>=0?row[companyIndex]||'—':'—',phone,status:'Warm' as const,owner:salesmen[i%salesmen.length],last:'Just imported'};}).filter(l=>l.phone.replace(/\\D/g,'').length>=10);
};
const onSheet=(file?:File)=>{if(!file)return;setUploadName(file.name);setUploadError('');setCsvRows([]);if(!file.name.toLowerCase().endsWith('.csv')){setUploadError('Google Sheet को File → Download → Comma-separated values (.csv) से डाउनलोड करके अपलोड करें।');return;}const reader=new FileReader();reader.onload=()=>{try{setCsvRows(parseCsv(String(reader.result||'')));}catch(e){setUploadError(e instanceof Error?e.message:'शीट पढ़ी नहीं जा सकी।');}};reader.onerror=()=>setUploadError('फाइल पढ़ने में समस्या आई।');reader.readAsText(file);};
const importLeads=()=>{if(!csvRows.length)return;setLeads(current=>[...csvRows,...current]);setNotice(csvRows.length+' leads assigned in preview');setCsvRows([]);setUploadName('');setTab('Salesmen');};
return <div className="shell"><aside className="sidebar"><div className="brand"><div className="brandmark">S</div><div><b>Sales CRM</b><small>SALES WORKSPACE</small></div></div>
<div className="workspace"><span className="avatar">{isAdmin?'A':'S'}</span><div><b>{isAdmin?'Admin workspace':'Sales workspace'}</b><small>{isAdmin?'Team activity only':'Your assigned leads'}</small></div></div>
<p className="navlabel">{isAdmin?'ADMINISTRATION':'MY WORK'}</p>
{(isAdmin?[{n:'Overview',i:LayoutDashboard},{n:'Salesmen',i:UserRound},{n:'Import Leads',i:FileUp},{n:'Settings',i:Settings}]:[{n:'Overview',i:LayoutDashboard},{n:'My Leads',i:Users},{n:'Call Queue',i:PhoneCall},{n:'Follow-ups',i:CalendarClock}]).map(({n,i:Icon})=><button key={n} className={'navitem '+(tab===n?'active':'')} onClick={()=>setTab(n)}><Icon size={18}/>{n}</button>)}
<div className="sidebottom"><button className="navitem" onClick={()=>changeRole(isAdmin?'salesman':'admin')}><ShieldCheck size={18}/>Switch to {isAdmin?'Salesman':'Admin'} view</button><div className="profile"><span className="avatar purple">{isAdmin?'AD':'AM'}</span><div><b>{isAdmin?'Administrator':'Amit Kumar'}</b><small>{isAdmin?'Admin role':'Salesman role · Demo'}</small></div><button className="iconbtn" onClick={()=>changeRole(isAdmin?'salesman':'admin')} aria-label="Switch role"><LogOut size={16}/></button></div></div></aside>
<main className="main"><header><div className="crumb">Sales CRM <span>/</span> <b>{isAdmin?'Admin':'Salesman'} / {tab}</b></div><div className="headright"><span className="live"><i/> {notice}</span><span className="avatar purple">{isAdmin?'AD':'AM'}</span></div></header>
<section className="content"><div className="welcome"><div><p className="eyebrow">{isAdmin?'ADMIN CONTROL PANEL':'SALESMAN WORKSPACE'}</p><h1>{isAdmin?'Admin Dashboard':'My Sales Dashboard'}</h1><p className="muted">{isAdmin?'सिर्फ टीम की last active जानकारी और lead import.':'सिर्फ आपको assign की गई leads, calls और follow-ups.'}</p></div></div>
{!isAdmin?<SalesmanWorkspace leads={visible}/>:tab==='Import Leads'?<section className="panel import-panel"><div className="panelhead"><div><h2>Google Sheet से Leads Import करें</h2><p className="muted">Google Sheets को CSV में डाउनलोड करें; मोबाइल नंबर के आधार पर leads बाँटी जाएँगी।</p></div><span className="count-badge">CSV</span></div><div className="import-steps"><b>1.</b> Google Sheet खोलें <b>2.</b> File → Download → CSV <b>3.</b> नीचे CSV अपलोड करें</div><label className="sheet-drop"><FileUp size={25}/><b>{uploadName||'CSV file यहाँ चुनें'}</b><small>Required column: Phone / Mobile · Optional: Name, Company</small><input type="file" accept=".csv,text/csv" onChange={e=>onSheet(e.target.files?.[0])}/></label>{uploadError&&<p className="import-error">{uploadError}</p>}{csvRows.length>0&&<><div className="import-preview"><b>{csvRows.length} valid leads मिलीं</b><span>Salesmen में बराबर बाँटने के लिए तैयार</span></div><div className="tablewrap"><table><thead><tr><th>NAME</th><th>PHONE</th><th>ASSIGNED SALESMAN</th></tr></thead><tbody>{csvRows.slice(0,8).map(l=><tr key={l.id}><td>{l.name}</td><td>{l.phone}</td><td>{l.owner}</td></tr>)}</tbody></table></div><button className="primary import-action" onClick={importLeads}>Confirm & assign {csvRows.length} leads</button></>}</section>:tab==='Salesmen'?<section className="panel"><div className="panelhead"><div><h2>Salesmen activity</h2><p className="muted">Admin को सिर्फ आखिरी app activity दिखाई जाएगी।</p></div></div><div className="salesmen-list">{salesmen.map((person,i)=><div className="salesman-status" key={person}><span className="avatar">{person[0]}</span><div><b>{person}</b><small>Salesman</small></div><div className="last-active"><b>Last active</b><small>App activity sync होने पर दिखेगा</small></div><span className="pill cold">Not connected</span></div>)}</div></section>:<><div className="admin-summary"><div className="stat"><div className="staticon blue"><UserRound/></div><p>Salesmen</p><strong>{salesmen.length}</strong><small>Team members</small></div><div className="stat"><div className="staticon green"><Activity/></div><p>Last active tracking</p><strong>Pending</strong><small>App login integration needed</small></div><div className="stat"><div className="staticon orange"><FileUp/></div><p>Imported leads</p><strong>{leads.length-initialLeads.length}</strong><small>Preview only · not saved to database</small></div></div><section className="panel admin-note"><h2>Team activity</h2><p className="muted">यहाँ leads की सूची या individual call monitoring नहीं दिखाई जाती। केवल salesmen की last app activity दिखाई जाएगी, जब login/activity tracking backend जुड़ जाएगा।</p><button className="primary" onClick={()=>setTab('Import Leads')}><FileUp size={16}/> Import leads from sheet</button></section></>}
<footer>Sales CRM <span>·</span> {isAdmin?'Admin control panel':'Salesman workspace'} <span className="footright">Role-based UI · Server-side authorization required</span></footer></section></main></div>;
}

type CallRecord={id:number;name:string;phone:string;time:string;duration:string;status:'Answered'|'Not answered'|'Busy';note:string};
function SalesmanWorkspace({leads}:{leads:Lead[]}){
 const [calls,setCalls]=useState<CallRecord[]>([]);
 const [file,setFile]=useState<File|null>(null);
 const [shareMessage,setShareMessage]=useState('');
 const [selected,setSelected]=useState('');
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState<'All'|'Hot'|'Warm'|'Cold'>('All');
 const [activeLead,setActiveLead]=useState<number|null>(null);
 const assigned=leads.filter(l=>filter==='All'||l.status===filter).filter(l=>(l.name+' '+l.phone+' '+l.company).toLowerCase().includes(query.toLowerCase()));
 const totalTalkSeconds=calls.reduce((sum,c)=>{const [m,s]=c.duration.split(':').map(Number);return sum+(m||0)*60+(s||0);},0);
 const talkLabel=totalTalkSeconds>=3600?Math.floor(totalTalkSeconds/3600)+'h '+Math.floor(totalTalkSeconds%3600/60)+'m':Math.floor(totalTalkSeconds/60)+'m';
 const phoneLink=(phone:string)=>'tel:'+phone.replace(/[^+\\d]/g,'');
 const startCall=(lead:Lead)=>{setSelected(lead.name);setActiveLead(lead.id);window.location.href=phoneLink(lead.phone);};
 const callNext=()=>{const next=assigned.find(l=>l.id!==activeLead);if(next)startCall(next);};
 const openWhatsApp=(lead:Lead)=>{window.open('https://wa.me/'+lead.phone.replace(/\\D/g,''),'_blank','noopener,noreferrer');};
 const pickFile=()=>document.getElementById('sales-file-input')?.click();
 const shareFile=async()=>{if(!file){setShareMessage('पहले कोई फाइल चुनें।');return;}const contact=leads.find(l=>l.name===selected);if(!contact){setShareMessage('पहले ग्राहक चुनें।');return;}try{if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Sales CRM',text:'Please find the attached file.'});setShareMessage('Share sheet खुल गई — WhatsApp चुनें।');}else{openWhatsApp(contact);setShareMessage('WhatsApp Web खुल गया। वहाँ attachment आइकन से फाइल जोड़कर भेजें।');}}catch{setShareMessage('Share cancel हुआ या browser ने अनुमति नहीं दी।');}};
 const addOutcome=(lead:Lead,status:CallRecord['status'])=>{setCalls(v=>[{id:Date.now(),name:lead.name,phone:lead.phone,time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),duration:'00:00',status,note:status==='Answered'?'Answered · duration sync pending':'No answer · retry later'},...v]);};
 return <div className="salesman-page">
  <div className="salesman-top"><div><span className="eyebrow">YOUR DAILY WORKSPACE</span><h2>My assigned leads</h2><p className="muted">अपनी assigned leads देखें, कॉल करें और WhatsApp पर मैसेज भेजें।</p></div><div className="date-chip"><CalendarClock size={16}/> {new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</div></div>
  <div className="sales-kpis">
   <div className="sales-kpi"><span className="kpi-icon purple-k"><Users/></span><small>Assigned leads</small><strong>{leads.length}</strong><em>आपको assign की गई कुल leads</em></div>
   <div className="sales-kpi"><span className="kpi-icon green-k"><PhoneCall/></span><small>Calls logged</small><strong>{calls.length}</strong><em>इस session में दर्ज calls</em></div>
   <div className="sales-kpi"><span className="kpi-icon blue-k"><CheckCircle2/></span><small>Answered</small><strong>{calls.filter(c=>c.status==='Answered').length}</strong><em>आपके दर्ज किए गए outcomes</em></div>
   <div className="sales-kpi"><span className="kpi-icon red-k"><Timer/></span><small>Talk time</small><strong>{talkLabel}</strong><em>वास्तविक duration sync होने पर अपडेट होगा</em></div>
  </div>
  <section className="panel lead-shortlist"><div className="sales-panel-head"><div><h2>Calling queue</h2><p className="muted">किसी lead पर Call दबाएँ या अगली lead पर जाएँ।</p></div><span className="count-badge">{assigned.length} leads</span></div>
   <div className="lead-toolbar"><label className="lead-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="नाम, कंपनी या मोबाइल नंबर खोजें"/></label><select className="lead-filter" value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option>All</option><option>Hot</option><option>Warm</option><option>Cold</option></select><button className="primary next-call" onClick={callNext} disabled={!assigned.length}><PhoneCall size={15}/> Call next</button></div>
   <div className="assigned-list">{assigned.map(l=><div className="assigned-lead" key={l.id}><div className="person"><span className="avatar\">{l.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</span><div><b>{l.name}</b><small>{l.company} · {l.phone}</small></div></div><span className={'pill '+l.status.toLowerCase()}><i/>{l.status}</span><button className="lead-action call-action" onClick={()=>startCall(l)} title={'Call '+l.name}><PhoneCall size={16}/> Call</button><button className="lead-action wa-action" onClick={()=>{setSelected(l.name);openWhatsApp(l);}} title={'WhatsApp '+l.name}><MessageCircle size={17}/></button></div>)}
   {!assigned.length&&<div className="empty-leads">इस filter में कोई lead नहीं मिली।</div>}</div>
  </section>
  <div className="sales-main-grid">
   <section className="panel call-panel"><div className="sales-panel-head"><div><h2>Recent call outcomes</h2><p className="muted">कॉल के बाद outcome दर्ज करें।</p></div><span className="today-tag">This session</span></div>
    {!calls.length?<div className="empty-leads">अभी कोई call outcome दर्ज नहीं है। कॉल के बाद नीचे से Answered या No answer चुनें।</div>:<div className="call-list">{calls.map(call=><div className="call-row" key={call.id}><span className={'call-status-icon '+(call.status==='Answered'?'answered':call.status==='Busy'?'busy':'missed')}>{call.status==='Answered'?<CheckCircle2 size={17}/>:<XCircle size={17}/>}</span><div className="call-person"><b>{call.name}</b><small>{call.phone} · {call.time}</small><span>{call.note}</span></div><div className="call-meta"><b>{call.duration}</b><small className={call.status==='Answered'?'status-good':'status-bad'}>{call.status}</small></div></div>)}</div>}
   </section>
   <section className="panel whatsapp-panel"><div className="wa-heading"><span><MessageCircle size={19}/></span><div><h2>WhatsApp file sharing</h2><p className="muted">PDF, quotation या image भेजें</p></div></div>
    <label className="share-label">Customer चुनें</label><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select customer</option>{leads.map(l=><option key={l.id} value={l.name}>{l.name} · {l.phone}</option>)}</select>
    <input id="sales-file-input" type="file" className="hidden-file" onChange={e=>{setFile(e.target.files?.[0]??null);setShareMessage('');}}/>
    <button className="file-pick" onClick={pickFile}><Paperclip size={16}/><span>{file?file.name:'Choose file to share'}</span><FileUp size={17}/></button>
    <button className="whatsapp-send" onClick={shareFile}><MessageCircle size={17}/> Share on WhatsApp</button>
    {shareMessage&&<p className="share-feedback">{shareMessage}</p>}
    <p className="share-note">WhatsApp Web में फाइल attach करके Send दबाना होगा। CRM WhatsApp से बिना पुष्टि फाइल नहीं भेजेगा।</p>
   </section>
  </div>
  <section className="panel outcome-panel"><div className="sales-panel-head"><div><h2>Quick call outcome</h2><p className="muted">हाल में जिस ग्राहक को कॉल किया, उसका परिणाम दर्ज करें।</p></div></div><div className="outcome-controls"><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select called lead</option>{leads.map(l=><option key={l.id} value={l.name}>{l.name}</option>)}</select><button className="outcome-yes" disabled={!leads.some(l=>l.name===selected)} onClick={()=>{const l=leads.find(x=>x.name===selected);if(l)addOutcome(l,'Answered');}}>Answered</button><button className="outcome-no" disabled={!leads.some(l=>l.name===selected)} onClick={()=>{const l=leads.find(x=>x.name===selected);if(l)addOutcome(l,'Not answered');}}>No answer</button></div></section>
  <p className="demo-warning">अभी leads और call outcomes demo/session state में हैं। असली lead assignment, auto-dial queue, call duration और activity sync के लिए backend, login और Android/telephony integration जोड़ना बाकी है।</p>
 </div>;
}

function Stat({title,value,change,icon,tone}:{title:string;value:string;change:string;icon:ReactNode;tone:string}){return <div className="stat"><div className={'staticon '+tone}>{icon}</div><p>{title}</p><strong>{value}</strong><small>{change}</small></div>;}
