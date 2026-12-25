import { useMemo, useState, type ReactNode } from 'react';
import { LayoutDashboard, Users, PhoneCall, CalendarClock, ChartNoAxesCombined, Settings, Search, Plus, LogOut, ShieldCheck, UserRound, Clock3, Flame, MessageCircle, FileUp, CheckCircle2, XCircle, Timer, ArrowUpRight, Paperclip } from 'lucide-react';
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
const [tab,setTab]=useState('Overview');const [leads,setLeads]=useState(initialLeads);const [query,setQuery]=useState('');
const [showAdd,setShowAdd]=useState(false);const [name,setName]=useState('');const [phone,setPhone]=useState('');const [owner,setOwner]=useState('Amit');
const [notice,setNotice]=useState('Demo data · API not connected');const isAdmin=role==='admin';
const visible=useMemo(()=>leads.filter(l=>(l.name+' '+l.company+' '+l.phone).toLowerCase().includes(query.toLowerCase())&&(isAdmin||l.owner==='Amit')),[leads,query,isAdmin]);
const changeRole=(next:Role)=>{setRole(next);setTab('Overview');history.replaceState({},'',next==='admin'?'/admin':'/salesman');};
const saveLead=async()=>{if(!name.trim()||!phone.trim())return;const lead:Lead={id:Date.now(),name:name.trim(),company:'New lead',phone:phone.trim(),status:'Warm',owner:isAdmin?owner:'Amit',last:'Just now'};setLeads(v=>[lead,...v]);setShowAdd(false);setName('');setPhone('');try{await api.createLead({name:lead.name,phone:lead.phone,company:lead.company,priority:'MEDIUM',assignedTo:lead.owner});setNotice('Lead saved to API');}catch{setNotice('Preview only · API not connected');}};
return <div className="shell"><aside className="sidebar"><div className="brand"><div className="brandmark">S</div><div><b>Sales CRM</b><small>SALES WORKSPACE</small></div></div>
<div className="workspace"><span className="avatar">{isAdmin?'A':'S'}</span><div><b>{isAdmin?'Admin workspace':'Sales workspace'}</b><small>{isAdmin?'Full team access':'Assigned leads only'}</small></div></div>
<p className="navlabel">{isAdmin?'ADMINISTRATION':'MY WORK'}</p>
{(isAdmin?[{n:'Overview',i:LayoutDashboard},{n:'All Leads',i:Users},{n:'Salesmen',i:UserRound},{n:'Call Reports',i:ChartNoAxesCombined},{n:'Settings',i:Settings}]:[{n:'Overview',i:LayoutDashboard},{n:'My Leads',i:Users},{n:'Call Queue',i:PhoneCall},{n:'Follow-ups',i:CalendarClock}]).map(({n,i:Icon})=><button key={n} className={'navitem '+(tab===n?'active':'')} onClick={()=>setTab(n)}><Icon size={18}/>{n}</button>)}
<div className="sidebottom"><button className="navitem" onClick={()=>changeRole(isAdmin?'salesman':'admin')}><ShieldCheck size={18}/>Switch to {isAdmin?'Salesman':'Admin'} view</button><div className="profile"><span className="avatar purple">{isAdmin?'AD':'AM'}</span><div><b>{isAdmin?'Administrator':'Amit Kumar'}</b><small>{isAdmin?'Admin role':'Salesman role · Demo'}</small></div><button className="iconbtn" onClick={()=>changeRole(isAdmin?'salesman':'admin')} aria-label="Switch role"><LogOut size={16}/></button></div></div></aside>
<main className="main"><header><div className="crumb">Sales CRM <span>/</span> <b>{isAdmin?'Admin':'Salesman'} / {tab}</b></div><div className="headright"><span className="live"><i/> {notice}</span><span className="avatar purple">{isAdmin?'AD':'AM'}</span></div></header>
<section className="content"><div className="welcome"><div><p className="eyebrow">{isAdmin?'ADMIN CONTROL PANEL':'SALESMAN WORKSPACE'}</p><h1>{isAdmin?'Admin Dashboard':'My Sales Dashboard'}</h1><p className="muted">{isAdmin?'Manage your team, leads and overall sales performance.':'Focus on your assigned leads, calls and follow-ups.'}</p></div><button className="primary" onClick={()=>setShowAdd(true)}><Plus size={17}/> Add lead</button></div>
{!isAdmin ? <SalesmanWorkspace leads={visible} /> : <><div className="stats"><Stat title={isAdmin?'Total leads':'My leads'} value={String(isAdmin?leads.length+124:visible.length)} change={isAdmin?'+12.8%':'Assigned to you'} icon={<Users/>} tone="blue"/><Stat title="Calls today" value={isAdmin?'86':'24'} change={isAdmin?'+8.2%':'Your calls'} icon={<PhoneCall/>} tone="green"/><Stat title="Follow-ups due" value={isAdmin?'14':'5'} change="Due today" icon={<CalendarClock/>} tone="orange"/><Stat title="Hot leads" value={String(visible.filter(l=>l.status==='Hot').length)} change="Needs attention" icon={<Flame/>} tone="red"/></div>
<div className="grid"><section className="panel leads"><div className="panelhead"><div><h2>{isAdmin?'All leads':'My assigned leads'}</h2><p className="muted">{isAdmin?'Review leads across your sales team':'Leads assigned to your account'}</p></div></div><div className="toolbar"><div className="search"><Search size={17}/><input placeholder="Search leads..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div>
<div className="tablewrap"><table><thead><tr><th>CONTACT</th><th>PRIORITY</th>{isAdmin&&<th>SALESMAN</th>}<th>LAST ACTIVITY</th><th>CALL</th></tr></thead><tbody>{visible.map(l=><tr key={l.id}><td><div className="person"><span className="avatar">{l.name.split(' ').map(s=>s[0]).join('').slice(0,2)}</span><div><b>{l.name}</b><small>{l.company} · {l.phone}</small></div></div></td><td><span className={'pill '+l.status.toLowerCase()}><i/>{l.status}</span></td>{isAdmin&&<td>{l.owner}</td>}<td className="muted">{l.last}</td><td><a className="call" href={'tel:'+l.phone.replaceAll(' ','')} aria-label={'Call '+l.name}><PhoneCall size={16}/></a></td></tr>)}</tbody></table>{visible.length===0&&<p className="empty">No leads found.</p>}</div></section>
<section className="panel activity"><div className="panelhead"><div><h2>{isAdmin?'Team snapshot':'Today at a glance'}</h2><p className="muted">{isAdmin?'Sales team activity':'Your activity'}</p></div></div>
{isAdmin?<><h3>Salesmen</h3>{salesmen.map((person,i)=><div className="follow" key={person}><span className="avatar">{person[0]}</span><div><b>{person}</b><small>{[32,28,26][i]} calls · {[18,15,12][i]} leads</small></div><span className="pill warm">Active</span></div>)}</>:<><div className="activitymetric"><div><small>Calls completed</small><h2>24 <span>/ 40</span></h2></div><span className="metricicon"><PhoneCall/></span></div><div className="progress"><span style={{width:'60%'}}/></div><div className="progresslabels"><span>Daily target</span><b>60%</b></div><div className="divider"/><h3>Next follow-ups</h3>{[['Rahul Sharma','10:30 AM'],['Priya Patel','11:00 AM'],['Karan Mehta','12:15 PM']].map(([n,t])=><div className="follow" key={n}><span className="dot hot"/><div><b>{n}</b><small><Clock3 size={12}/> {t}</small></div></div>)}</>}
</section></div></>}<footer>Sales CRM <span>·</span> {isAdmin?'Admin control panel':'Salesman workspace'} <span className="footright">Role-based UI · Server-side authorization required</span></footer></section></main>
{showAdd&&<div className="overlay" onClick={()=>setShowAdd(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modalhead"><h2>Add new lead</h2><button onClick={()=>setShowAdd(false)}>×</button></div><label>Full name</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Rahul Sharma"/><label>Phone number</label><input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 98765 43210"/>{isAdmin&&<><label>Assign to salesman</label><select value={owner} onChange={e=>setOwner(e.target.value)}>{salesmen.map(s=><option key={s}>{s}</option>)}</select></>}<div className="modalactions"><button className="filter" onClick={()=>setShowAdd(false)}>Cancel</button><button className="primary" onClick={saveLead}>Save lead</button></div></div></div>}</div>;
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
