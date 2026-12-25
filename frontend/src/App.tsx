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
 const [calls,setCalls]=useState<CallRecord[]>([
  {id:1,name:'Rahul Sharma',phone:'+91 98765 43210',time:'10:42 AM',duration:'08:24',status:'Answered',note:'Interested · Send quotation'},
  {id:2,name:'Priya Patel',phone:'+91 98765 12340',time:'10:18 AM',duration:'00:00',status:'Not answered',note:'No response · Retry at 4 PM'},
  {id:3,name:'Mohit Verma',phone:'+91 99887 76655',time:'09:56 AM',duration:'05:12',status:'Answered',note:'Asked for callback tomorrow'},
  {id:4,name:'Sneha Jain',phone:'+91 91234 56780',time:'09:32 AM',duration:'00:00',status:'Busy',note:'Line busy · Try again'}
 ]);
 const [file,setFile]=useState<File|null>(null);const [shareMessage,setShareMessage]=useState('');const [selected,setSelected]=useState('Rahul Sharma');
 const answered=calls.filter(c=>c.status==='Answered').length;const missed=calls.length-answered;
 const pickFile=()=>document.getElementById('sales-file-input')?.click();
 const shareFile=async()=>{if(!file){setShareMessage('पहले कोई फाइल चुनें।');return;}const contact=leads.find(l=>l.name===selected);try{if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Share from Sales CRM',text:'Please find the attached file.'});setShareMessage('Share sheet खुल गई — WhatsApp चुनें।');}else{if(contact)window.open('https://wa.me/'+contact.phone.replace(/\\D/g,''),'_blank');setShareMessage('WhatsApp chat खुल गई। फाइल वहाँ Attach करके भेजें; इस browser में direct file-share उपलब्ध नहीं है।');}}catch{setShareMessage('Share cancel हुआ या browser ने अनुमति नहीं दी।');}};
 const addCall=(status:CallRecord['status'])=>{const person=leads.find(l=>l.name===selected);if(!person)return;setCalls(v=>[{id:Date.now(),name:person.name,phone:person.phone,time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),duration:'00:00',status,note:status==='Answered'?'Call outcome update करें':'Follow-up required'},...v]);};
 return <div className="salesman-page">
  <div className="salesman-top"><div><span className="eyebrow">YOUR DAILY PERFORMANCE</span><h2>Good morning, Amit 👋</h2><p className="muted">यहाँ आपकी calls, talk time और follow-ups का पूरा हिसाब है।</p></div><div className="date-chip"><CalendarClock size={16}/> Today · {new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</div></div>
  <div className="sales-kpis">
   <div className="sales-kpi"><span className="kpi-icon purple-k"><PhoneCall/></span><small>Total calls</small><strong>{calls.length+38}</strong><em>आज किए गए कॉल</em></div>
   <div className="sales-kpi"><span className="kpi-icon green-k"><Timer/></span><small>Total talk time</small><strong>2h 18m</strong><em>औसत 4m 12s / answered call</em></div>
   <div className="sales-kpi"><span className="kpi-icon blue-k"><CheckCircle2/></span><small>Answered</small><strong>{answered+24}</strong><em>कॉल उठाए गए</em></div>
   <div className="sales-kpi"><span className="kpi-icon red-k"><XCircle/></span><small>Not answered</small><strong>{missed+10}</strong><em>Missed / Busy / No answer</em></div>
  </div>
  <div className="sales-main-grid">
   <section className="panel call-panel"><div className="sales-panel-head"><div><h2>Call activity</h2><p className="muted">आपने किसको फोन लगाया और क्या नतीजा रहा</p></div><span className="today-tag">Today</span></div>
    <div className="call-summary"><div><b>{calls.length+38}</b><small>Total calls</small></div><div><b>2h 18m</b><small>Talk time</small></div><div><b>68%</b><small>Answer rate</small></div></div>
    <div className="call-list">{calls.map(call=><div className="call-row" key={call.id}><span className={'call-status-icon '+(call.status==='Answered'?'answered':call.status==='Busy'?'busy':'missed')}>{call.status==='Answered'?<CheckCircle2 size={17}/>:<XCircle size={17}/>}</span><div className="call-person"><b>{call.name}</b><small>{call.phone} · {call.time}</small><span>{call.note}</span></div><div className="call-meta"><b>{call.duration}</b><small className={call.status==='Answered'?'status-good':'status-bad'}>{call.status}</small></div><a className="call" href={'tel:'+call.phone.replaceAll(' ','')} title="Call again"><PhoneCall size={16}/></a></div>)}</div>
    <button className="view-all" onClick={()=>setCalls(v=>[...v])}>View call history <ArrowUpRight size={15}/></button>
   </section>
   <div className="sales-right-col">
    <section className="panel follow-panel"><div className="sales-panel-head"><div><h2>Follow-ups due</h2><p className="muted">आज जिनसे दोबारा बात करनी है</p></div><span className="count-badge">5</span></div>
     {[['Priya Patel','04:00 PM','No answer'],['Karan Mehta','04:30 PM','Quotation sent'],['Mohit Verma','Tomorrow','Callback']].map(([n,t,d])=><div className="sales-follow" key={n}><span className="follow-dot"/><div><b>{n}</b><small>{d}</small></div><time>{t}</time></div>)}
    </section>
    <section className="panel whatsapp-panel"><div className="wa-heading"><span><MessageCircle size={19}/></span><div><h2>WhatsApp file sharing</h2><p className="muted">Customer को quotation, PDF या image भेजें</p></div></div>
     <label className="share-label">Customer चुनें</label><select value={selected} onChange={e=>setSelected(e.target.value)}>{leads.map(l=><option key={l.id}>{l.name}</option>)}</select>
     <input id="sales-file-input" type="file" className="hidden-file" onChange={e=>{setFile(e.target.files?.[0]??null);setShareMessage('');}}/>
     <button className="file-pick" onClick={pickFile}><Paperclip size={16}/><span>{file?file.name:'Choose file to share'}</span><FileUp size={17}/></button>
     <button className="whatsapp-send" onClick={shareFile}><MessageCircle size={17}/> Share on WhatsApp</button>
     {shareMessage&&<p className="share-feedback">{shareMessage}</p>}
     <p className="share-note">फाइल शेयर करने से पहले customer और attachment जाँच लें। भेजने की पुष्टि WhatsApp में होगी।</p>
    </section>
   </div>
  </div>
  <section className="panel lead-shortlist"><div className="sales-panel-head"><div><h2>My assigned leads</h2><p className="muted">अपनी leads खोलें या सीधे कॉल करें</p></div><span className="count-badge">{leads.length}</span></div><div className="assigned-list">{leads.map(l=><div className="assigned-lead" key={l.id}><div className="person"><span className="avatar">{l.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</span><div><b>{l.name}</b><small>{l.company} · {l.phone}</small></div></div><span className={'pill '+l.status.toLowerCase()}><i/>{l.status}</span><a href={'tel:'+l.phone.replaceAll(' ','')} className="primary call-cta"><PhoneCall size={15}/> Call</a></div>)}</div></section>
  <p className="demo-warning">Demo metrics और call records हैं — वास्तविक SIM call logs, duration और WhatsApp delivery के लिए Android companion app / WhatsApp integration जोड़ना बाकी है।</p>
 </div>;
}

function Stat({title,value,change,icon,tone}:{title:string;value:string;change:string;icon:ReactNode;tone:string}){return <div className="stat"><div className={'staticon '+tone}>{icon}</div><p>{title}</p><strong>{value}</strong><small>{change}</small></div>;}
