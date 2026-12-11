'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { CulturalArtifactGallery } from '@/app/cultural-artifact-gallery'

const paths: Record<string,string> = {
  grove:'M12 22V7m0 7C7 14 3 11 3 5c5 0 9 3 9 9Zm0 3c0-6 4-9 9-10 0 6-4 10-9 10Z',
  archive:'M4 6h16v14H4zM3 3h18v3H3zm6 8h6', fire:'M12 22a7 7 0 0 0 7-7c0-3-2-5-3-6 0 3-2 3-2 3 1-5-2-9-4-10 1 5-2 7-4 10-3 5 0 10 6 10Zm0 0c-3 0-4-3-2-5l2-3 2 3c2 2 1 5-2 5Z',
  book:'M12 6v15M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 3-2-3-5-4-9-3Z', map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15',
  circle:'M12 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM6 21a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm12 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm-3-13a3 3 0 1 1 5 2c-2 1-2 1-2 3m0 3h.01', plus:'M12 5v14M5 12h14', minus:'M5 12h14', chevron:'m9 5 7 7-7 7', down:'m6 9 6 6 6-6', arrow:'M4 12h15m-6-6 6 6-6 6', bell:'M18 8a6 6 0 1 0-12 0c0 6-2 7-2 8h16c0-1-2-2-2-8Zm-8 11a2 2 0 0 0 4 0',
  clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2', up:'m7 11 5-5 5 5m-5-5v13', desc:'m7 13 5 5 5-5m-5 5V5', fit:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5', image:'M3 4h18v16H3zm0 12 6-6 5 5 2-2 5 5M16 8h.01', mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0Zm-3 5v1a6 6 0 0 0 12 0v-1m-6 7v4m-4 0h8', pin:'M12 22s7-7 7-13A7 7 0 0 0 5 9c0 6 7 13 7 13Zm0-10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', x:'m6 6 12 12M18 6 6 18', menu:'M4 6h16M4 12h16M4 18h16', check:'m5 12 4 4L19 6', play:'m8 5 12 7-12 7Z', volume:'M3 9h4l5-4v14l-5-4H3zm13 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12', mute:'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5'
}
function Icon({ name, size=20 }: {name:string,size?:number}) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d={paths[name] || paths.grove}/></svg> }

type Person = {id:number; name:string; dates:string; place:string; generation:number; ancestor?:boolean; parent?:number; relation?:string; clan?:string; decisions?:string[]; sample?:boolean}
const initial:Person[] = [
  {id:1,name:'Nyaboke Mogaka',dates:'1928–2006',place:'Tabaka',generation:0,ancestor:true,sample:true,decisions:['Established the family homestead']},
  {id:2,name:'Josphat Mogaka',dates:'Born 1951',place:'Ogembo',generation:1,parent:1},
  {id:3,name:'Grace Kerubo',dates:'Born 1956',place:'Kisii Town',generation:1,parent:1},
  {id:4,name:'Peter Mogaka',dates:'Born 1978',place:'Ogembo',generation:2,parent:2},
  {id:5,name:'Alice Moraa',dates:'Born 1982',place:'Tabaka',generation:2,parent:2},
  {id:6,name:'Diana Nyanchama',dates:'Born 1987',place:'Kisii Town',generation:2,parent:3},
  {id:7,name:'Brian Onsare',dates:'Born 1991',place:'Nyamira',generation:2,parent:3},
]
type Memory = {title:string; type:string; meta:string; image?:string; icon:string; text:string; audio?:string; video?:string; person?:number}
const starterMemories:Memory[] = [
  {title:'Grandmother’s homestead',type:'PHOTO',meta:'Family album · c. 1986',image:'homestead',icon:'image',person:1,text:'A gathering at the old family homestead in Tabaka, remembered through the people who grew up there.'},
  {title:'How we chose our land',type:'ORAL HISTORY',meta:'Josphat Mogaka',image:'obokano',icon:'mic',person:2,text:'A story prompt about choosing a place to settle, planting the first crops and making a home. No archival audio is attached to this sample.'},
  {title:'From Tabaka to Nyamira',type:'MIGRATION STORY',meta:'Family migration',image:'highlands',icon:'map',text:'Trace the places our family calls home, from the hills around Tabaka to Nyamira.'},
]
const nav = [{label:'Family Tree',icon:'grove'},{label:'Memories',icon:'archive'},{label:'Sit by the Fire',icon:'fire'},{label:'Traditions',icon:'book'},{label:'Migration Map',icon:'map'},{label:'Circle of Elders',icon:'circle'}]
const views = [{label:'Tree',icon:'grove'},{label:'Ancestors',icon:'up'},{label:'Descendants',icon:'desc'},{label:'Timeline',icon:'clock'},{label:'Map',icon:'map'}]
const traditions = [
  ['Naming','The stories carried by our names.','grove'],['Marriage and Dowry','Family accounts of courtship and marriage.','circle'],['Initiation and Coming of Age','Personal recollections, shared with care.','fire'],['Food and Recipes','Banana, finger millet and sorghum at the family table.','book'],['Songs and Dances','Melodies and gatherings remembered by family.','mic'],['Proverbs','Words and wisdom passed between generations.','help'],['Migration Stories','Where we went and what we took with us.','map'],['Crafts','Soapstone, basketry and pottery.','archive'],
]
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-panel px-4 text-[15px] font-semibold text-ink hover:bg-soft'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#385b36] px-[17px] text-[15px] font-semibold text-white hover:bg-[#29472d]'
const field = 'min-h-12 w-full rounded-xl border border-line bg-paper px-3 py-2 text-[17px] text-ink'
const eyebrow = 'text-[12px] font-bold tracking-[.14em]'
const panel = 'rounded-[24px] border border-line bg-panel'

function Pattern({className=''}:{className?:string}) {
  return <div aria-hidden="true" className={`h-[9px] ${className}`} style={{backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='9' viewBox='0 0 24 9'%3E%3Cpath d='M0 4.5 6 1l6 3.5L18 8l6-3.5M0 4.5 6 8l6-3.5L18 1l6 3.5' fill='none' stroke='%23af8a61' stroke-opacity='.58' stroke-width='.8'/%3E%3C/svg%3E")`}}/>
}
function Plant({ gold=false, variant=0, className='' }:{gold?:boolean;variant?:number;className?:string}) {
  const greens = ['#55773c','#789050','#385c35','#80994e','#456a3b','#668649']
  const colors = gold ? ['#8a9a50','#a6a460','#537340','#9e9f58','#668447','#859452'] : greens
  return <svg viewBox="0 0 136 109" className={className} aria-hidden="true">
    {gold && <><circle cx="68" cy="51" r="42" fill="#e5ca7f" fillOpacity=".23" stroke="#bc954a" strokeOpacity=".6" strokeDasharray="2 4"/><circle cx="68" cy="51" r="36" fill="none" stroke="#be9b4f" strokeOpacity=".3"/></>}
    <ellipse cx="68" cy="97" rx="27" ry="4" fill="#7c8752" opacity=".18"/>
    <g transform={variant%2 ? 'translate(136 0) scale(-1 1)' : ''}>
      <path d="M63 95c4-15 3-32 6-51l6-1c-4 19-5 36-5 52Z" fill="#71844b" stroke="#475c36" strokeWidth="1.3"/>
      <path d="M66 87l5-4m-4-5 5-5m-3-6 4-5" stroke="#c4c387" strokeWidth="1.2" fill="none"/>
      {[[-76,.88],[-51,1.03],[-24,.9],[12,.93],[43,1.08],[71,.89]].map(([angle,scale],i)=><g key={angle} transform={`translate(71 56) rotate(${angle + (variant%3-1)*5}) scale(${scale})`}>
        <path d="M0 1C-5-8-13-21-10-33l2 2C-9-39-2-48 4-54c5 9 5 16 3 22l2-2C10-22 5-10 0 1Z" fill={colors[i]} stroke="#3c5b36" strokeWidth=".85"/>
        <path d="M0 0c1-20 2-35 4-52M2-17l-8-10m9 3 4-9m-4 0-5-8" stroke="#d0cf92" strokeOpacity=".72" fill="none" strokeWidth=".8"/>
      </g>)}
    </g>
    <path d="M45 96q11-1 19 1m7 1q10-2 20-1" fill="none" stroke="#8b925d" strokeWidth="1" strokeLinecap="round"/>
  </svg>
}
function Landscape({map=false}:{map?:boolean}) {
  return <svg viewBox="0 0 800 480" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
    <defs><pattern id={map?'mapdots':'grovedots'} width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".75" fill="#a89d78" opacity=".30"/></pattern></defs>
    <rect width="800" height="480" fill={`url(#${map?'mapdots':'grovedots'})`}/>
    <path d="M0 361C129 304 204 405 320 378S455 318 557 348s163 14 243-35v167H0Z" fill="#e0e4c6" opacity=".45"/>
    <path d="M0 414c90-39 142-39 249-3s145 5 213-7 119-1 178 12 120-10 160-29v93H0Z" fill="#d6dfbc" opacity=".40"/>
    <g fill="none" stroke="#a9ae82" strokeWidth="1" opacity=".46">
      {[0,1,2,3,4,5].map(i=><path key={i} transform={`translate(0 ${i*10})`} d="M-26 333c111-62 163-43 224-19s100 44 162 37 83-37 161-27 141 50 210 16 88-48 104-39"/>)}
      {[0,1,2,3].map(i=><path key={i} transform={`translate(${i*15} ${i*11})`} d="M-32 108c90-45 146-24 183 6s-15 56-88 43-112 18-115 57M636 68c95-41 153-28 191 23s-27 57-65 47-78-16-104 17"/>)}
    </g>
    <g fill="none" stroke="#99a277" opacity=".58" strokeLinecap="round">
      {[[42,290],[93,375],[736,260],[682,360],[240,407],[538,434],[755,416],[34,195],[768,175]].map(([x,y])=><path key={x} transform={`translate(${x} ${y})`} d="m0 12 0-11m0 9q-1-5-6-7m6 7q3-6 7-7m-12 11h12"/>)}
    </g>
  </svg>
}
function ArchiveImage({ image, className='' }:{image?:string;className?:string}) {
  const [failed,setFailed]=useState(false)
  useEffect(()=>setFailed(false),[image])
  return image&&!failed ? <img src={image.startsWith('blob:')?image:`/${image}.webp`} alt="" onError={()=>setFailed(true)} className={`size-full object-cover ${className}`}/> : <div className={`grid size-full place-items-center bg-[#d9c5ae] text-[#634934] ${className}`}><Icon name="archive" size={34}/></div>
}
function Modal({title,children,close,wide=false}:{title:string;children:ReactNode;close:()=>void;wide?:boolean}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const previously=document.activeElement as HTMLElement|null; const dialog=ref.current;dialog?.showModal();return()=>{dialog?.close();previously?.focus()}},[])
  return <dialog ref={ref} onCancel={(e)=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-24px)] ${wide?'max-w-3xl':'max-w-lg'} overflow-y-auto rounded-3xl border border-line bg-panel p-5 text-ink shadow-2xl backdrop:bg-[#211d18]/60 sm:p-7`}>
    <header className="mb-5 flex items-start justify-between gap-3"><h2 className="font-serif text-3xl">{title}</h2><button type="button" aria-label="Close" onClick={close} className={`${button} !px-3`}><Icon name="x"/></button></header>{children}
  </dialog>
}

function FamilyTree({people,open,view}:{people:Person[];open:(p:Person)=>void;view:string}) {
  const [zoom,setZoom]=useState(1)
  const subset=view==='Ancestors'?people.filter(p=>p.ancestor):view==='Descendants'?people.filter(p=>p.generation>0):people
  const generations=[...new Set(subset.map(p=>p.generation))].sort((a,b)=>a-b)
  const rows=new Map<number,Person[]>()
  for(const person of subset) rows.set(person.generation,[...(rows.get(person.generation)??[]),person])
  const cardWidth=208,cardHeight=112,columnGap=24,rowGap=88,margin=32
  const widestRow=Math.max(1,...[...rows.values()].map(row=>row.length))
  const width=margin*2+widestRow*cardWidth+(widestRow-1)*columnGap
  const height=margin*2+Math.max(1,generations.length)*cardHeight+(Math.max(1,generations.length)-1)*rowGap
  const positions=new Map<number,{x:number;y:number}>()
  for(const [rowIndex,generation] of generations.entries()){
    const row=rows.get(generation)??[]
    const rowWidth=row.length*cardWidth+Math.max(0,row.length-1)*columnGap
    const offset=(width-rowWidth)/2
    row.forEach((person,index)=>positions.set(person.id,{
      x:offset+index*(cardWidth+columnGap),
      y:margin+rowIndex*(cardHeight+rowGap),
    }))
  }
  return <div className={`${panel} overflow-hidden`}>
    <div className="border-b border-line bg-panel px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-[12px] font-bold tracking-[.12em] text-leaf">{view==='Tree'?'FAMILY TREE':view.toUpperCase()}</p><p className="mt-1 text-[14px] text-muted">Select a person to explore their story and connections.</p></div>
        <div className="flex rounded-xl border border-line bg-paper shadow-sm">
        {[['minus','Zoom out',()=>setZoom(z=>Math.max(.8,z-.15))],['plus','Zoom in',()=>setZoom(z=>Math.min(1.8,z+.15))],['fit','Reset view',()=>setZoom(1)]].map(([ic,title,act])=><button type="button" key={String(ic)} aria-label={String(title)} onClick={act as ()=>void} className="grid size-11 place-items-center first:rounded-l-xl last:rounded-r-xl not-first:border-l border-[#e4decb] hover:bg-[#e8ead8]"><Icon name={String(ic)} size={17}/></button>)}
        </div>
      </div>
      <div className="overflow-auto bg-[#f0eadb] p-4 sm:p-6" tabIndex={0} aria-label="Scrollable family tree">
        {subset.length===0?<p className="grid min-h-64 place-items-center text-center text-muted">No family members in this view yet.</p>:<div className="relative" style={{width:width*zoom,height:height*zoom}}>
          <div className="relative origin-top-left" style={{width,height,transform:`scale(${zoom})`}}>
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0" width={width} height={height}>
              {subset.map(person=>{
                const parent=person.parent===undefined?undefined:positions.get(person.parent)
                const child=positions.get(person.id)
                if(!parent||!child)return null
                const startX=parent.x+cardWidth/2
                const startY=parent.y+cardHeight
                const endX=child.x+cardWidth/2
                const endY=child.y
                const midpoint=(startY+endY)/2
                return <path key={`${person.parent}-${person.id}`} d={`M${startX} ${startY} C${startX} ${midpoint},${endX} ${midpoint},${endX} ${endY}`} fill="none" stroke="#8d9a69" strokeWidth="2.5"/>
              })}
            </svg>
            {subset.map(person=>{
              const position=positions.get(person.id)
              if(!position)return null
              const initials=person.name.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase()
              return <button key={person.id} type="button" onClick={()=>open(person)} className={`group absolute flex h-[112px] w-[208px] flex-col justify-center rounded-2xl border bg-panel p-3 text-left shadow-[0_8px_24px_#25382212] transition hover:-translate-y-1 hover:shadow-[0_14px_30px_#25382220] ${person.ancestor?'border-[#c9ad6c] ring-1 ring-[#e6d9b8]':'border-line'}`} style={{left:position.x,top:position.y}}>
                <span className="flex items-center gap-3">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-full font-semibold ${person.ancestor?'bg-rose-soft text-rose':'bg-soft text-leaf'}`}>{initials}</span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-[15px] font-semibold text-ink">{person.name}</strong>
                    <small className="mt-1 block truncate text-[13px] text-muted">{person.dates||'Dates not recorded'}</small>
                  </span>
                  <Icon name="chevron" size={16}/>
                </span>
                <span className="mt-2 flex items-center gap-2 pl-1 text-[12px] text-muted">
                  <i className={`size-2 rounded-full ${person.ancestor?'bg-rose':'bg-[#668c66]'}`}/>
                  {person.ancestor?'Family elder':person.place||'Family member'}
                </span>
              </button>
            })}
          </div>
        </div>}
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-[14px] text-muted sm:px-5">
      <span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#668c66]"/> Family member</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-rose"/> Family elder</span><span className="ml-auto flex items-center gap-2"><Icon name="grove" size={16}/> {generations.length} {generations.length===1?'generation':'generations'}</span>
    </div>
  </div>
}

function Migration({people}:{people:Person[]}) {
  const places=['Tabaka','Ogembo','Kisii Town','Nyamira']
  const coords=[[21,74],[39,62],[56,43],[77,26]]
  const [place,setPlace]=useState(places[0])
  return <section className={`${panel} overflow-hidden`}>
    <div className="relative isolate min-h-[340px] overflow-hidden bg-[#edf0d8] text-[#283c28] sm:min-h-[470px]">
      <Landscape map/>
      <div className="absolute top-5 left-5 z-10 max-w-42 rounded-xl bg-[#fcf9eb] p-3 sm:max-w-none"><p className={eyebrow}>ILLUSTRATED MAP</p><p className="font-serif text-xl">Kisii & Nyamira</p></div>
      <svg viewBox="0 0 1000 500" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true"><path d="M0 160c245 4 305 245 565 94s306-17 435-34" stroke="#84a4a3" fill="none" strokeWidth="9" opacity=".45"/><path d="M210 370Q305 392 390 310T560 215Q640 157 770 130" stroke="#915239" strokeWidth="3" strokeDasharray="9 10" className="animate-[trail_4s_linear_infinite]" fill="none"/></svg>
      {places.map((p,i)=><button key={p} type="button" onClick={()=>setPlace(p)} aria-pressed={p===place} style={{left:`${coords[i][0]}%`,top:`${coords[i][1]}%`}} className={`absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full px-2 text-[14px] font-semibold shadow sm:px-3 ${p===place?'bg-[#2f5233] text-white':'bg-[#fffaf0]'}`}><Icon name="pin" size={17}/>{p}</button>)}
    </div>
    <div className="p-5"><h3 className="text-2xl">{place}</h3><p className="mt-1 text-[17px] text-muted">{people.filter(p=>p.place===place).map(p=>p.name).join(', ')||'No family members linked to this place yet.'}</p></div>
  </section>
}

function Recorder({save}:{save:(m:Memory)=>void}) {
  const prompts=['Tell us about your wedding','How did you choose your land?','Who taught you to cook?']
  const [prompt,setPrompt]=useState(prompts[0]),[language,setLanguage]=useState('English'),[helper,setHelper]=useState(false),[consent,setConsent]=useState(false),[recording,setRecording]=useState(false),[audio,setAudio]=useState(''),[text,setText]=useState(''),[status,setStatus]=useState('')
  const rec=useRef<MediaRecorder|null>(null), stream=useRef<MediaStream|null>(null), speech=useRef<{stop:()=>void}|null>(null)
  useEffect(()=>()=>{stream.current?.getTracks().forEach(t=>t.stop());speech.current?.stop()},[])
  async function toggle() {
    if(recording){rec.current?.stop();speech.current?.stop();setRecording(false);return}
    setStatus('')
    try {
      stream.current=await navigator.mediaDevices.getUserMedia({audio:true})
      const r=new MediaRecorder(stream.current);rec.current=r;const chunks:Blob[]=[]
      r.ondataavailable=e=>chunks.push(e.data)
      r.onstop=()=>{setAudio(URL.createObjectURL(new Blob(chunks,{type:r.mimeType})));stream.current?.getTracks().forEach(t=>t.stop())}
      r.start();setRecording(true)
      const w=window as unknown as Record<string,any>
      const Recognition=w.SpeechRecognition||w.webkitSpeechRecognition
      if(!Recognition||language==='Ekegusii'){setStatus('Live transcription is unavailable for this browser or language. You can type a transcript below.');return}
      const s=new Recognition();speech.current=s;s.lang=language==='Swahili'?'sw-KE':'en-KE';s.continuous=true;s.interimResults=true
      const before=text
      s.onresult=(event:any)=>setText([before,Array.from(event.results as ArrayLike<any>).map(v=>v[0].transcript).join(' ')].filter(Boolean).join(' '))
      s.onerror=()=>setStatus('Live transcription stopped. You can still record and edit the transcript.')
      s.start()
    } catch {stream.current?.getTracks().forEach(t=>t.stop());setStatus('Microphone access is unavailable. You can still write and save the story.')}
  }
  return <div className="grid gap-5 lg:grid-cols-[1fr_.85fr]">
    <section className="relative isolate flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-3xl bg-[#261c19] p-5 text-center text-[#fff0dc]">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_78%,#794028,transparent_64%)]"/>
      <p className={eyebrow}>PULL UP A SEAT</p>
      <svg viewBox="0 0 180 150" className="my-4 h-32 w-40" aria-hidden="true"><path d="M61 126C35 99 36 47 30 14m89 112c26-27 25-79 31-112M35 25q56 13 110 0M59 113q30-15 62 0l-6 23q-25 18-49 0Z" fill="#744631" stroke="#e6ab70" strokeWidth="5" strokeLinecap="round"/>{Array.from({length:8},(_,i)=><path key={i} d={`M${46+i*12} 30L${65+i*7} 119`} stroke="#f7d49b" strokeWidth="1.7" className={recording?'animate-[hum_.17s_ease-in-out_infinite]':''} style={{animationDelay:`${i*18}ms`}}/>)}</svg>
      <button type="button" aria-pressed={recording} disabled={helper&&!consent} onClick={toggle} className="grid size-[74px] place-items-center rounded-full border-4 border-[#f1b39b] bg-[#a34c32] text-white shadow-[0_0_35px_#d87749] disabled:opacity-55">{recording?<span className="size-5 rounded-sm bg-white"/>:<Icon name="mic" size={29}/>}<span className="sr-only">{recording?'Stop recording':'Record story'}</span></button>
      <p className="mt-4 text-[17px]">{recording?'Recording…':helper&&!consent?'Confirm consent to record':'Tap to record'}</p>
    </section>
    <section className={`${panel} space-y-4 p-5`}>
      <h2 className="text-2xl">A story to begin with</h2>
      <div className="flex flex-wrap gap-2">{prompts.map(p=><button type="button" aria-pressed={prompt===p} onClick={()=>setPrompt(p)} key={p} className={`${button} ${p===prompt?'!bg-soft !text-leaf':''}`}>{p}</button>)}</div>
      <label className="block text-[17px]">Story language<select disabled={recording} className={`${field} mt-1`} value={language} onChange={e=>setLanguage(e.target.value)}>{['English','Ekegusii','Swahili'].map(l=><option key={l}>{l}</option>)}</select></label>
      <label className="flex min-h-11 items-center gap-2 text-[17px]"><input type="checkbox" disabled={recording} checked={helper} onChange={e=>{setHelper(e.target.checked);setConsent(false)}}/> Helper mode</label>
      {helper&&<div className="rounded-xl bg-soft p-3"><p className="text-[17px]">Please ask the elder if they agree to be recorded and have this story kept in the family archive.</p><label className="flex min-h-11 items-center gap-2 text-[17px]"><input type="checkbox" disabled={recording} checked={consent} onChange={e=>setConsent(e.target.checked)}/> The elder gives consent</label></div>}
      <label className="block text-[17px]">Transcript<textarea value={text} onChange={e=>setText(e.target.value)} className={`${field} mt-1 min-h-24`} placeholder="Spoken words or handwritten notes go here…"/></label>
      {status&&<p role="status" className="text-[14px] text-clay">{status}</p>}{audio&&<audio controls src={audio} className="w-full"/>}
      <button type="button" disabled={recording||(!audio&&!text.trim())||(helper&&!consent)} className={`${primary} disabled:opacity-50`} onClick={()=>save({title:prompt,type:'ORAL HISTORY',meta:language,image:'obokano',icon:'mic',text:text.trim()||'Audio recording',audio})}>Save to memories</button>
    </section>
  </div>
}

type Request = {name:string;contact:string;relationship:string;reason:string;votes:number[]}
const elders=['Josphat','Grace','Peter','Alice','Diana','Brian','Esther','Samuel']
const threshold=Math.ceil(elders.length*.2)
function StoneCircle({request}:{request:Request}) {
  const approved=request.votes.length>=threshold
  return <div className="relative mx-auto my-5 aspect-square w-full max-w-[260px]">
    <div className="absolute inset-[12%] rounded-full border border-dashed border-[#af8a61]"/>
    {elders.map((e,i)=>{const angle=i*Math.PI/4-Math.PI/2;const voted=request.votes.includes(i);return <span key={e} title={`${e}: ${voted?'approved':'not voted'}`} aria-label={`${e}: ${voted?'approved':'not voted'}`} style={{left:`${50+Math.cos(angle)*39}%`,top:`${50+Math.sin(angle)*39}%`,rotate:`${i*16-24}deg`}} className={`absolute grid h-9 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[47%_52%_41%_49%] border shadow-sm ${voted?'border-[#60743f] bg-[#536b39] text-white':'border-[#c8a08f] bg-[#e8b7a8] text-[#3d2a24]'}`}>{voted?<Icon name="check" size={19}/>:i+1}</span>})}
    <div className="absolute inset-[26%] grid content-center rounded-full bg-soft px-2 text-center text-leaf"><strong className="font-serif text-3xl">{request.votes.length}/{elders.length}</strong><small className="text-[14px]">{approved?'Approved':'Pending'}</small></div>
  </div>
}
function MiniMemory({m,open}:{m:Memory;open:()=>void}) {
  return <button type="button" onClick={open} className="group flex min-h-[78px] w-full items-center gap-3 rounded-[15px] border border-line bg-panel p-2 text-left hover:bg-soft">
    <span className="size-[57px] shrink-0 overflow-hidden rounded-[10px] bg-soft"><ArchiveImage image={m.image} className="object-center"/></span>
    <span className="min-w-0 flex-1"><span className={`${eyebrow} block text-clay`}>{m.type}</span><strong className="block font-serif text-[16px] leading-tight">{m.title}</strong><small className="mt-1 block text-[14px] leading-tight text-muted">{m.meta}</small></span><span className="mr-1 text-muted"><Icon name="chevron" size={15}/></span>
  </button>
}
function FeatureMemory({m,open}:{m:Memory;open:()=>void}) {
  return <button type="button" onClick={open} className="group relative isolate flex min-h-[195px] w-full flex-col justify-end overflow-hidden rounded-[17px] border border-[#574a35] bg-[#48382c] p-4 text-left text-[#fff8ea]">
    <span className="absolute inset-0 -z-10"><ArchiveImage image={m.image} className="object-[50%_39%] transition-transform duration-500 group-hover:scale-105"/></span><span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#201b15] from-0% via-[#201b15]/50 via-48% to-transparent"/>
    <span className={`absolute top-3 left-3 flex items-center gap-1.5 rounded-md bg-[#faf1df] px-2 py-1 text-[#3b3226] ${eyebrow}`}><Icon name={m.icon} size={14}/>{m.type}</span>
    <strong className="font-serif text-[23px] leading-tight">{m.title}</strong><small className="mt-1 text-[14px]">{m.meta}</small>
  </button>
}
function Profile({person,people,memories,onPerson,onMemory,onAdd,onDecision}:{person:Person;people:Person[];memories:Memory[];onPerson:(p:Person)=>void;onMemory:(m:Memory)=>void;onAdd:()=>void;onDecision:(value:string)=>void}) {
  const tabs=['Story','Career and Decisions','Photos and Videos','Traditions','Family Links']
  const [tab,setTab]=useState(tabs[0])
  const associated=memories.filter(m=>m.person===person.id)
  const linked=people.filter(p=>p.id===person.parent||p.parent===person.id)
  return <>
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-3 sm:p-4">
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-[21px] border-4 border-[#e8b7a8] bg-[#f1dfc7] sm:size-24"><Plant gold={person.ancestor} className="w-20"/></div>
      <div><p className={`${eyebrow} text-clay`}>{person.ancestor?'ANCESTOR':'FAMILY MEMBER'}</p><p className="mt-1 text-[17px]">{person.dates||'Life dates not recorded'}</p><p className="text-[17px] text-muted">{person.place||'Home not recorded'}{person.clan?` · ${person.clan}`:''}</p></div>
    </div>
    <div className="my-4 flex flex-wrap gap-2" aria-label="Profile sections">{tabs.map(t=><button type="button" key={t} onClick={()=>setTab(t)} aria-pressed={t===tab} className={`${button} ${t===tab?'!bg-soft !text-leaf':''}`}>{t}</button>)}</div>
    {tab==='Story'&&<><p className="text-[17px] text-muted">{person.sample?'Remembered as the family elder who helped establish the Mogaka family home in Tabaka. Her story is a starting point for the family archive.':'This part of the family story is still being gathered.'}</p>{associated.map((m,i)=><div className="mt-3" key={i}><MiniMemory m={m} open={()=>onMemory(m)}/></div>)}</>}
    {tab==='Career and Decisions'&&<div className="space-y-3"><h3 className="text-2xl">The life river</h3><div className="relative flex gap-4 overflow-x-auto rounded-xl bg-[#dce8df] p-5 text-[#2f4636]">{[person.dates||'Life dates unknown',person.place?`Home in ${person.place}`:'Home unknown',...person.decisions||[]].map((l,i)=><span key={i} className="min-w-26 text-center text-[15px]"><span className="mx-auto mb-2 grid h-10 w-14 place-items-center rounded-[48%_42%_48%_45%] bg-[#805a43] font-semibold text-white">{i+1}</span>{l}</span>)}</div><form className="flex flex-wrap items-end gap-2" onSubmit={e=>{e.preventDefault();const f=e.currentTarget;const value=String(new FormData(f).get('decision')).trim();if(value){onDecision(value);f.reset()}}}><label className="min-w-36 flex-1">A life decision or career milestone<input name="decision" required className={`${field} mt-1`}/></label><button className={`${primary} min-h-12`} type="submit">Place a stone</button></form></div>}
    {tab==='Photos and Videos'&&(associated.some(m=>m.type==='PHOTO'||m.type==='VIDEO')?associated.filter(m=>m.type==='PHOTO'||m.type==='VIDEO').map((m,i)=><FeatureMemory key={i} m={m} open={()=>onMemory(m)}/>):<p className="text-[17px] text-muted">No photos or videos linked yet.</p>)}
    {tab==='Traditions'&&<p className="text-[17px] text-muted">No traditions linked to this person yet.</p>}
    {tab==='Family Links'&&<div className="space-y-2">{linked.length?linked.map(p=><button key={p.id} className={`${button} w-full !justify-between`} onClick={()=>onPerson(p)}>{p.name}<Icon name="chevron"/></button>):<p className="text-[17px] text-muted">No relatives linked yet.</p>}<button className={primary} onClick={onAdd}><Icon name="plus"/> Link a relative</button></div>}
  </>
}

const headings:Record<string,[string,string,string]> = {
  'Family Tree':['OUR FAMILY HERITAGE','The Mogaka Family Tree','Explore the people, relationships and stories that make your family what it is.'],
  Memories:['THE FAMILY ARCHIVE','Memories','Keep the photographs, voices and stories you want your family to remember.'],
  'Sit by the Fire':['THE ORAL HISTORY ROOM','Sit by the Fire','Take a seat, choose a story prompt and listen to a voice you want to remember.'],
  Traditions:['THE TRADITIONS LIBRARY','Traditions','Explore the practices, recipes and words passed down through our family.'],
  'Migration Map':['PLACES WE CALL HOME','Migration Map','Follow the family’s journey across the Kisii and Nyamira highlands.'],
  'Circle of Elders':['FAMILY ACCESS','Circle of Elders','Propose a viewer and see how the family’s elders approve access.'],
}
export default function App() {
  const [page,setPage]=useState('Family Tree'),[view,setView]=useState('Tree'),[people,setPeople]=useState(initial),[memories,setMemories]=useState(starterMemories)
  const [dark,setDark]=useState(false),[elder,setElder]=useState(false),[menu,setMenu]=useState(false),[family,setFamily]=useState('Mogaka Family'),[language,setLanguage]=useState('English')
  const [modal,setModal]=useState(''),[person,setPerson]=useState<Person|null>(null),[memory,setMemory]=useState<Memory|null>(null),[topic,setTopic]=useState<string[]>([]),[parent,setParent]=useState(1),[filter,setFilter]=useState('All'),[toast,setToast]=useState('')
  const [step,setStep]=useState(0),[joining,setJoining]=useState(false),[claim,setClaim]=useState(''),[muted,setMuted]=useState(true)
  const [requests,setRequests]=useState<Request[]>([{name:'Esther’s guest',contact:'',relationship:'Family friend',reason:'To learn more about the family’s history.',votes:[0]}]),[requestIndex,setRequestIndex]=useState(0),[voter,setVoter]=useState(0)
  const melody=useRef<AudioContext|null>(null)
  const request=requests[requestIndex]
  useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(''),4000);return()=>clearTimeout(timer)},[toast])
  useEffect(()=>{if(modal!=='welcome'){void melody.current?.close().catch(()=>{});melody.current=null;setMuted(true)}},[modal])
  function go(p:string){setPage(p);setMenu(false);setModal('');window.scrollTo({top:0,behavior:'instant'})}
  function showPerson(p:Person){setPerson(p);setModal('person')}
  function showMemory(m:Memory){setMemory(m);setModal('memory')}
  function addPerson(p=1){setParent(p);setModal('add')}
  function savePerson(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const data=new FormData(e.currentTarget);const name=String(data.get('name')||'').trim();if(!name)return
    const relation=String(data.get('relationship')||'Child'), base=people.find(p=>p.id===parent)
    const nextId=Math.max(0,...people.map(p=>p.id))+1
    const newPerson={id:nextId,name,dates:String(data.get('dates')||''),place:String(data.get('place')||''),generation:base?(relation==='Parent'?base.generation-1:relation==='Child'?base.generation+1:base.generation):0,ancestor:data.get('ancestor')==='on',parent:base?(relation==='Parent'?base.parent:base.id):undefined,relation}
    setPeople(prev=>[...prev.map(p=>p.id===parent&&relation==='Parent'?{...p,parent:nextId}:p),newPerson]);setView('Tree');go('Family Tree');setToast(`${name} was added to the family tree.`)
  }
  async function playMelody() {
    if(!muted){await melody.current?.close().catch(()=>{});melody.current=null;setMuted(true);return}
    try{const ctx=new AudioContext();melody.current=ctx;await ctx.resume();setMuted(false)
      const notes=[220,330,392,440,392,330,294,262,330,392,330,220]
      notes.forEach((n,i)=>{const start=ctx.currentTime+i*.38;const string=ctx.createOscillator(),amp=ctx.createGain();string.type='triangle';string.frequency.value=n;amp.gain.setValueAtTime(.001,start);amp.gain.exponentialRampToValueAtTime(.09,start+.014);amp.gain.exponentialRampToValueAtTime(.001,start+.45);string.connect(amp).connect(ctx.destination);string.start(start);string.stop(start+.47)})
      window.setTimeout(()=>{if(melody.current===ctx){void ctx.close();melody.current=null;setMuted(true)}},notes.length*380+140)
    }catch{setToast('Sound is unavailable on this device.')}
  }
  const title=page==='Family Tree'&&family!=='Mogaka Family'?`The ${family} Family Tree`:headings[page][1]
  const stats=[['grove',people.length,'Family members'],['circle',new Set(people.map(p=>p.generation)).size,'Generations'],['pin',new Set(people.map(p=>p.place).filter(Boolean)).size,'Home places']]
  const close=()=>setModal('')
  return <div data-dark={dark} data-elder={elder} className="inka-cultural-background min-h-dvh bg-paper text-ink">
    <aside className={`${menu?'flex':'hidden'} fixed inset-y-0 left-0 z-30 w-[244px] flex-col border-r border-[#4e603b] bg-[#263d2b] text-[#fbf2df] lg:flex`}>
      <div className="px-6 pt-7 pb-6">
        <button type="button" onClick={()=>{go('Family Tree')}} className="flex min-h-12 items-center gap-3 rounded-xl text-left" aria-label="Inka home">
          <span className="grid size-11 place-items-center rounded-[15px] border border-[#839166] bg-[#40553a] text-[#e9b0b7]"><Icon name="grove" size={25}/></span><span><strong className="block font-serif text-[34px] leading-[.92] font-medium tracking-[-.045em]">Inka<span className="text-[#e9b0b7]">.</span></strong><small className="mt-1.5 block text-[12px] font-semibold tracking-[.15em] text-[#eadfc7]">OUR HOME</small></span>
        </button>
      </div>
      <Pattern className="mx-6 opacity-70"/>
      <nav className="mt-6 flex-1 overflow-y-auto px-3.5" aria-label="Main navigation">
        <p className={`${eyebrow} mb-2 px-3 text-[#ded7b9]`}>FAMILY SPACE</p>
        {nav.map(n=><button type="button" key={n.label} onClick={()=>go(n.label)} aria-current={page===n.label?'page':undefined} className={`mb-1 flex min-h-[49px] w-full items-center gap-3 rounded-xl border px-3 text-left text-[15px] font-medium ${page===n.label?'border-[#788653] bg-[#455a38] text-[#fff5dd]':'border-transparent text-[#f2eddf] hover:bg-[#354a34]'}`}><Icon name={n.icon} size={19}/><span>{n.label}</span>{page===n.label&&<span className="ml-auto size-1.5 rounded-full bg-[#e7c572]"/>}</button>)}
      </nav>
      <div className="relative isolate overflow-hidden px-3.5 pb-4">
        <svg viewBox="0 0 230 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 w-full" aria-hidden="true"><g fill="none" stroke="#49654a" opacity=".55">{Array.from({length:8},(_,i)=><path key={i} transform={`translate(0 ${i*8})`} d="M-10 60q45-39 102-1t145-30"/>)}</g></svg>
        {[['settings','Settings','settings'],['help','Help & welcome','welcome']].map(([icon,label,id])=><button type="button" key={id} onClick={()=>{setMenu(false);setStep(0);setModal(id)}} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] hover:bg-[#304d35]"><Icon name={icon} size={19}/>{label}</button>)}
        <Link href="/" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[15px] hover:bg-[#304d35]"><Icon name="arrow" size={19}/>Public website</Link>
        <p className="mt-2 border-t border-[#597259] px-3 pt-3 text-[12px] font-medium tracking-[.1em] text-[#e5dbc2]">ROOTED IN KISII, KENYA</p>
      </div>
    </aside>
    {menu&&<button type="button" aria-label="Close navigation" onClick={()=>setMenu(false)} className="fixed inset-0 z-20 bg-black/45 lg:hidden"/>}
    <div className="lg:ml-[244px]">
      <header className="flex min-h-[70px] items-center justify-between gap-2 border-b border-line bg-panel px-3.5 sm:px-7 xl:px-9">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button type="button" aria-label="Open navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line text-leaf lg:hidden"><Icon name="menu"/></button>
          <button type="button" onClick={()=>setModal('family')} className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg text-left text-[15px] font-semibold text-ink hover:text-leaf"><span className="hidden size-8 shrink-0 place-items-center rounded-full bg-soft text-leaf sm:grid"><Icon name="grove" size={16}/></span><span className="truncate">{family}</span><Icon name="down" size={15}/></button>
          <span className="hidden text-line sm:inline">/</span><span className="hidden text-[14px] text-muted sm:inline">{page}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button type="button" onClick={()=>setElder(!elder)} aria-pressed={elder} className={`${button} hidden !gap-2 !rounded-full !px-3 sm:inline-flex`}><span className="font-serif text-[18px]">Aa</span> Elder mode <span aria-hidden="true" className={`relative h-4 w-7 rounded-full ${elder?'bg-[#486944]':'bg-[#c8c1b2]'}`}><i className={`absolute top-0.5 size-3 rounded-full bg-white ${elder?'right-0.5':'left-0.5'}`}/></span></button>
          <button type="button" onClick={()=>setModal('notifications')} aria-label="Notifications" className="relative grid size-11 place-items-center rounded-full border border-line text-muted hover:bg-soft"><Icon name="bell" size={19}/><i className="absolute top-2.5 right-2.5 size-1.5 rounded-full bg-[#aa553a]"/></button>
          <button type="button" onClick={()=>setModal('settings')} aria-label="Account and appearance settings" className="grid size-11 place-items-center rounded-full border border-[#d6aa95] bg-[#edcab9] text-[14px] font-bold text-[#502d20]">{claim?claim.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase():'AM'}</button>
        </div>
      </header>
      <main className="mx-auto max-w-[1600px] px-4 pt-7 pb-24 sm:px-7 sm:pt-8 lg:pb-10 xl:px-9">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-5 gap-y-4">
          <div><p className={`${eyebrow} mb-2 flex items-center gap-2 text-clay`}><span className="h-px w-5 bg-current"/> {headings[page][0]}</p><h1 className="font-serif text-[clamp(2.35rem,4vw,3.65rem)] leading-[1.04] font-medium tracking-[-.047em]">{title}</h1><p className="mt-3 max-w-[640px] text-[17px] leading-[1.55] text-muted">{headings[page][2]}</p></div>
          {page==='Family Tree'&&<button type="button" className={`${primary} mb-0.5`} onClick={()=>addPerson(people[0]?.id)}><Icon name="plus" size={19}/> Add family member</button>}
          {page==='Circle of Elders'&&<button type="button" className={primary} onClick={()=>setModal('invite')}><Icon name="plus"/> Propose a viewer</button>}
          {page==='Memories'&&<div className="flex flex-wrap gap-2"><button type="button" className={button} onClick={()=>setModal('upload')}><Icon name="plus"/> Add photo or video</button><button type="button" className={primary} onClick={()=>go('Sit by the Fire')}><Icon name="mic"/> Record a story</button></div>}
        </div>
        <Pattern className="mb-5"/>
        {page==='Family Tree'&&<div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_318px]">
          <section className="min-w-0" aria-label="Family tree">
            <div className={`${panel} mb-3 flex flex-wrap gap-0.5 rounded-[15px] p-1.5 sm:gap-1`} aria-label="Family views">
              {views.map(v=><button type="button" key={v.label} aria-pressed={v.label===view} onClick={()=>setView(v.label)} className={`flex min-h-11 flex-auto items-center justify-center gap-1.5 rounded-[10px] px-2 text-[14px] font-semibold sm:px-3 ${v.label===view?'bg-soft text-leaf':'text-muted hover:bg-paper'}`}><Icon size={16} name={v.icon}/>{v.label}</button>)}
            </div>
            {view==='Map'?<Migration people={people}/>:view==='Timeline'?<div className={`${panel} space-y-3 p-4 sm:p-6`}><h2 className="text-2xl">Across the generations</h2>{[...people].sort((a,b)=>a.generation-b.generation||a.dates.localeCompare(b.dates)).map(p=><button key={p.id} type="button" onClick={()=>showPerson(p)} className={`${button} w-full !justify-start text-left`}><Icon name={p.ancestor?'clock':'grove'}/><span className="flex-1">{p.name}</span><span className="text-muted">{p.dates}</span><Icon name="chevron" size={16}/></button>)}</div>:<FamilyTree view={view} people={people} open={showPerson}/>}
            <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">{stats.map(([icon,value,label])=><div key={label} className={`${panel} flex min-w-0 flex-col items-center gap-1 rounded-[15px] px-1.5 py-2.5 text-center sm:flex-row sm:gap-3 sm:px-3.5 sm:text-left`}><span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-soft text-leaf"><Icon name={String(icon)} size={18}/></span><div className="min-w-0"><strong className="block font-serif text-[24px] leading-none">{value}</strong><small className="text-[14px] text-muted">{label}</small></div></div>)}</div>
          </section>
          <aside className="min-w-0 space-y-3" aria-label="Family archive preview">
            <div className={`${panel} p-3.5 sm:p-4`}>
              <div className="mb-3 flex items-center gap-2.5"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#ebc3b4] text-[#673823]"><Icon name="archive" size={18}/></span><div><h2 className="font-serif text-[24px] leading-none tracking-[-.035em]">Carved Memories</h2><p className="mt-1 text-[14px] text-muted">From the family archive</p></div></div>
              <div className="grid gap-2.5 md:grid-cols-3 xl:grid-cols-1">{memories[0]?<FeatureMemory m={memories[0]} open={()=>showMemory(memories[0])}/>:<p className="text-[17px] text-muted md:col-span-full">The archive is ready for your first memory.</p>}{memories.slice(1,3).map((m,i)=><MiniMemory key={i} m={m} open={()=>showMemory(m)}/>)}</div>
              <button type="button" onClick={()=>go('Memories')} className="mt-1.5 flex min-h-11 w-full items-center justify-between rounded-lg px-1 text-[15px] font-semibold text-leaf hover:bg-soft">View all memories <Icon name="arrow" size={18}/></button>
            </div>
            <button type="button" onClick={()=>go('Circle of Elders')} className={`${panel} flex min-h-[82px] w-full items-center gap-3 px-3.5 text-left hover:bg-soft`}><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eee1bd] text-[#6c572e]"><Icon name="circle" size={19}/></span><span className="flex-1"><strong className="block font-serif text-[19px] leading-tight">Circle of Elders</strong><small className="text-[14px] text-muted">{requests.filter(r=>r.votes.length<threshold).length} pending viewer {requests.filter(r=>r.votes.length<threshold).length===1?'request':'requests'}</small></span><Icon name="chevron" size={16}/></button>
          </aside>
        </div>}
        {page==='Migration Map'&&<Migration people={people}/>}
        {page==='Sit by the Fire'&&<Recorder save={m=>{setMemories(prev=>[m,...prev]);setFilter('All');go('Memories');setToast('Story saved for this session.')}}/>}
        {page==='Memories'&&<><div className="mb-4 flex flex-wrap gap-2">{['All','PHOTO','VIDEO','ORAL HISTORY','MIGRATION STORY'].map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)} className={`${button} capitalize ${filter===f?'!bg-soft !text-leaf':''}`}>{f.toLowerCase()}</button>)}</div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{memories.filter(m=>filter==='All'||m.type===filter).map((m,i)=><FeatureMemory key={`${m.title}-${i}`} m={m} open={()=>showMemory(m)}/>)}</div>{!memories.some(m=>filter==='All'||m.type===filter)&&<p className={`${panel} p-5 text-[17px] text-muted`}>No memories in this category yet.</p>}</>}
        {page==='Traditions'&&<><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{traditions.map((t,i)=><button type="button" key={t[0]} onClick={()=>{setTopic(t);setModal('tradition')}} className={`min-h-[174px] rounded-[22px] border border-[#cdb9a6] p-4 text-left text-[#32251e] shadow-[inset_0_0_0_4px_#fff4e240] hover:shadow-md ${['bg-[#f0d7c5]','bg-[#eee1bd]','bg-[#e7e1d3]','bg-[#dfe7d2]'][i%4]}`}><Icon name={t[2]} size={25}/><h2 className="mt-3 text-2xl leading-tight">{t[0]}</h2><p className="mt-2 text-[17px]">{t[1]}</p></button>)}</div><CulturalArtifactGallery compact/></>}
        {page==='Circle of Elders'&&<div className="grid items-start gap-4 lg:grid-cols-[.75fr_1.25fr]">
          <section className={`${panel} space-y-3 p-4`}><h2 className="text-2xl">Viewer requests</h2>{requests.map((r,i)=><button type="button" key={i} aria-pressed={i===requestIndex} onClick={()=>{setRequestIndex(i);setVoter(0)}} className={`${button} w-full !justify-between text-left ${i===requestIndex?'!bg-soft':''}`}><span>{r.name}</span><span className="text-[14px] text-muted">{r.votes.length>=threshold?'Approved':'Pending'}</span></button>)}</section>
          <section className={`${panel} p-5`}><p className={`${eyebrow} text-clay`}>VIEWER PROPOSAL</p><h2 className="mt-1 text-3xl">{request.name}</h2><p className="mt-2 text-[17px] text-muted">{request.relationship}{request.contact&&` · ${request.contact}`}</p><p className="mt-2 text-[17px]">{request.reason}</p><StoneCircle request={request}/><p className="text-[17px]">Approval requires at least 20% of eligible elders: {threshold} of {elders.length} votes.</p><p className="mt-2 text-[14px] text-muted">Demo voting only. Approval does not send an invitation or grant access.</p><div className="mt-4 flex flex-wrap items-end gap-2"><label className="flex-1 text-[17px]">Demo elder<select className={`${field} mt-1`} value={voter} onChange={e=>setVoter(Number(e.target.value))}>{elders.map((e,i)=><option key={e} value={i}>{e}{request.votes.includes(i)?' (already voted)':''}</option>)}</select></label><button type="button" disabled={request.votes.includes(voter)} className={`${primary} min-h-12 disabled:opacity-50`} onClick={()=>{setRequests(prev=>prev.map((r,i)=>i===requestIndex&&!r.votes.includes(voter)?{...r,votes:[...r.votes,voter]}:r));setToast('Approval stone placed.')}}>Place approval stone</button></div></section>
        </div>}
      </main>
    </div>
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-line bg-panel px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-3px_14px_#2d261113] lg:hidden">
      {[nav[0],nav[1],nav[2],nav[3]].map(n=><button key={n.label} type="button" aria-current={page===n.label?'page':undefined} onClick={()=>go(n.label)} className={`flex min-h-[63px] flex-col items-center justify-center gap-1 rounded-xl text-center text-[14px] font-medium ${page===n.label?'bg-soft text-leaf':'text-muted'}`}><Icon name={n.icon} size={19}/>{n.label==='Family Tree'?'Tree':n.label==='Sit by the Fire'?'By the Fire':n.label}</button>)}
    </nav>
    {modal==='add'&&<Modal title="Add a family member" close={close}><form onSubmit={savePerson} className="space-y-3">
      <label className="block">Name<input required name="name" className={`${field} mt-1`} placeholder="The name they are known by"/></label>
      <label className="block">Life dates<input name="dates" className={`${field} mt-1`} placeholder="e.g. Born 1951, or around 1930"/></label>
      <label className="block">Home place<input name="place" list="home-places" className={`${field} mt-1`} placeholder="Village, town or area"/><datalist id="home-places">{['Tabaka','Ogembo','Kisii Town','Nyamira'].map(p=><option key={p} value={p}/>)}</datalist></label>
      <label className="block">Connect to<select className={`${field} mt-1`} value={parent} onChange={e=>setParent(Number(e.target.value))}>{people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label className="block">Relationship<select className={`${field} mt-1`} name="relationship">{['Child','Parent','Spouse','Sibling'].map(r=><option key={r}>{r}</option>)}</select></label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="ancestor"/> Mark as an ancestor</label><button className={primary} type="submit"><Icon name="grove"/> Add to family tree</button>
    </form></Modal>}
    {modal==='person'&&person&&<Modal title={person.name} close={close} wide><Profile key={person.id} person={person} people={people} memories={memories} onMemory={showMemory} onPerson={showPerson} onAdd={()=>addPerson(person.id)} onDecision={decision=>{const updated={...person,decisions:[...person.decisions||[],decision]};setPerson(updated);setPeople(prev=>prev.map(p=>p.id===person.id?updated:p))}}/></Modal>}
    {modal==='upload'&&<Modal title="Add a photo or video" close={close}><form className="space-y-3" onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget),file=d.get('media'),title=String(d.get('title')).trim();if(!(file instanceof File)||!file.size||!title)return;const isVideo=file.type.startsWith('video/');if(!isVideo&&!file.type.startsWith('image/')){setToast('Choose an image or a video.');return}const url=URL.createObjectURL(file);setMemories(prev=>[{title,type:isVideo?'VIDEO':'PHOTO',meta:'Family album',icon:isVideo?'play':'image',text:String(d.get('story')).trim(),image:isVideo?undefined:url,video:isVideo?url:undefined,person:Number(d.get('person'))||undefined},...prev]);setFilter('All');close();setToast('Memory added for this session.')}}><label className="block">Title<input name="title" required className={`${field} mt-1`}/></label><label className="block">Photo or video<input className={`${field} mt-1`} name="media" type="file" accept="image/*,video/*" required/></label><label className="block">Tell us about it<textarea name="story" className={`${field} mt-1 min-h-20`}/></label><label className="block">Link to a family member<select name="person" className={`${field} mt-1`}><option value="">No link</option>{people.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label><button type="submit" className={primary}>Add to the archive</button></form></Modal>}
    {modal==='memory'&&memory&&<Modal title={memory.title} close={close} wide>
      <div className="h-56 overflow-hidden rounded-[22px] border-4 border-[#e8b7a8] bg-soft sm:h-72">{memory.video?<video controls src={memory.video} className="size-full bg-black" aria-label={memory.title}/>:<ArchiveImage image={memory.image} className="object-[50%_38%]"/>}</div>
      <p className={`${eyebrow} mt-4 text-clay`}>{memory.type} · {memory.meta}</p><p className="my-3 whitespace-pre-wrap text-[17px] text-muted">{memory.text}</p>{memory.audio&&<audio controls src={memory.audio} className="mb-3 w-full"/>}
      {people.filter(p=>p.id===memory.person).map(p=><button type="button" key={p.id} className={button} onClick={()=>showPerson(p)}><Icon name="grove"/>{p.name}</button>)}
      {memory.type==='MIGRATION STORY'&&<button className={button} type="button" onClick={()=>go('Migration Map')}>Open migration map <Icon name="arrow"/></button>}
    </Modal>}
    {modal==='tradition'&&<Modal title={topic[0]} close={close} wide>
      <div className="mb-4 h-52 overflow-hidden rounded-[22px] border-4 border-[#e8b7a8]"><ArchiveImage image={topic[0]==='Songs and Dances'?'obokano':topic[0]==='Migration Stories'?'highlands':'homestead'} className="object-[50%_38%]"/></div><p className="text-[17px]">{topic[1]}</p><p className="my-3 text-[17px] text-muted">Ask someone in the family what they remember and how this practice has changed. Share only stories you have permission to preserve.</p><div className="flex flex-wrap gap-2"><button className={primary} type="button" onClick={()=>go('Sit by the Fire')}><Icon name="mic"/> Record a family account</button>{people[0]&&<button className={button} type="button" onClick={()=>showPerson(people[0])}><Icon name="grove"/>{people[0].name}</button>}</div>
    </Modal>}
    {modal==='invite'&&<Modal title="Propose a viewer" close={close}><form className="space-y-3" onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget);const next={name:String(d.get('name')).trim(),contact:String(d.get('contact')).trim(),relationship:String(d.get('relationship')).trim(),reason:String(d.get('reason')).trim(),votes:[]};if(!next.name||!next.contact||!next.reason||!next.relationship)return;setRequestIndex(requests.length);setRequests([...requests,next]);setVoter(0);go('Circle of Elders');setToast('Viewer request placed before the demo elders.')}}>{[['Name','name'],['Contact (email or phone)','contact'],['Relationship to the family','relationship'],['Why should they be invited?','reason']].map(([label,name])=><label className="block" key={name}>{label}{name==='reason'?<textarea required name={name} className={`${field} mt-1 min-h-22`}/>:<input required name={name} className={`${field} mt-1`}/>}</label>)}<button type="submit" className={primary}>Send to the Circle</button></form></Modal>}
    {modal==='settings'&&<Modal title="Make yourself at home" close={close}><div className="space-y-3"><label className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-paper px-3">Elder mode <input type="checkbox" checked={elder} onChange={e=>setElder(e.target.checked)}/></label><label className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-paper px-3">Dark mode <input type="checkbox" checked={dark} onChange={e=>setDark(e.target.checked)}/></label><label className="block">Preferred language<select value={language} onChange={e=>setLanguage(e.target.value)} className={`${field} mt-1`}>{['English','Ekegusii','Swahili'].map(l=><option key={l}>{l}</option>)}</select></label><p className="text-[17px] text-muted">The demo interface is in English. Your language preference and changes stay in this session.</p></div></Modal>}
    {modal==='notifications'&&<Modal title="Family updates" close={close}><p className="mb-4 text-[17px] text-muted">{requests.filter(r=>r.votes.length<threshold).length} pending viewer requests in the Circle of Elders.</p><button type="button" className={primary} onClick={()=>go('Circle of Elders')}>Open the Circle <Icon name="arrow"/></button></Modal>}
    {modal==='family'&&<Modal title="Your family space" close={close}><button type="button" className={`${button} mb-3 w-full !justify-between`} onClick={()=>go('Family Tree')}>{family}<Icon name="check"/></button><button type="button" className={primary} onClick={()=>{setStep(0);setModal('welcome')}}>Start or join an Inka <Icon name="arrow"/></button></Modal>}
    {modal==='welcome'&&<Modal title={step===0?'Return home.':step===1?'Claim your place':joining?'Join my family':'Create your family tree'} close={close}>
      {step===0&&<><div className="relative grid min-h-40 place-items-center overflow-hidden rounded-2xl bg-[#edf0d8]"><Landscape/><Plant gold className="relative w-44 origin-bottom animate-[sprout_.85s_ease-out]"/><button type="button" aria-label={muted?'Play welcome melody':'Mute welcome melody'} onClick={playMelody} className={`${button} absolute top-2 right-2 !px-3`}><Icon name={muted?'mute':'volume'}/></button></div><p className="mt-4 text-[17px]">Inka means “home” in Ekegusii. Bring your family’s people, relationships and stories together.</p><div className="mt-4 flex flex-wrap gap-2"><button type="button" className={primary} onClick={()=>{setJoining(false);setStep(1)}}>Start our Inka</button><button type="button" className={button} onClick={()=>{setJoining(true);setStep(1)}}>Join my family</button></div></>}
      {step===1&&<form className="space-y-3" onSubmit={e=>{e.preventDefault();const n=String(new FormData(e.currentTarget).get('claim')).trim();if(n){setClaim(n);setStep(2)}}}><label className="block">Language<select value={language} onChange={e=>setLanguage(e.target.value)} className={`${field} mt-1`}>{['Ekegusii','Swahili','English'].map(l=><option key={l}>{l}</option>)}</select></label><label className="block">Your name<input defaultValue={claim} required name="claim" className={`${field} mt-1`}/></label>{['Clan','Sub-clan','Home area'].map(l=><label key={l} className="block">{l}<input defaultValue="" list={`claim-${l}`} className={`${field} mt-1`} placeholder="Type to search or leave blank"/><datalist id={`claim-${l}`}>{['I don’t know yet',...(l==='Home area'?['Tabaka','Ogembo','Kisii Town','Nyamira']:[])].map(p=><option key={p} value={p}/>)}</datalist></label>)}<details className="rounded-xl bg-paper p-3"><summary className="min-h-8 cursor-pointer font-semibold">Ask an elder</summary><p className="text-[17px] text-muted">Try asking: “What names does our family use for our clan and home area?” It’s fine to leave these fields blank for now.</p></details><button type="submit" className={primary}>Continue <Icon name="arrow"/></button></form>}
      {step===2&&joining&&<div className="space-y-3"><p className="text-[17px] text-muted">Joining a shared family requires a live invitation. You can explore the Mogaka family’s sample family tree in this prototype.</p><button type="button" className={primary} onClick={()=>go('Family Tree')}>Explore the sample family tree</button></div>}
      {step===2&&!joining&&<form className="space-y-3" onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget),n=String(d.get('name')).trim(),f=String(d.get('family')).trim();if(!n||!f)return;setFamily(f);setMemories([]);setPeople([{id:1,name:n,dates:String(d.get('dates')),place:String(d.get('place')),ancestor:d.get('ancestor')==='on',generation:0}]);setView('Tree');go('Family Tree');setToast('Your family tree has been created. You can now add relatives.')}}><p className="text-[17px] text-muted">Start with the oldest relative you remember, then add parents, children or spouses.</p><label className="block">Family space name<input name="family" required className={`${field} mt-1`}/></label><label className="block">Ancestor’s name<input name="name" required className={`${field} mt-1`}/></label><label className="block">Life dates<input name="dates" className={`${field} mt-1`}/></label><label className="block">Home place<input name="place" className={`${field} mt-1`}/></label><label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="ancestor" defaultChecked/> Mark as an ancestor</label><button type="submit" className={primary}><Icon name="grove"/> Create family tree</button></form>}
    </Modal>}
    {toast&&<p role="status" className="fixed right-3 bottom-20 z-40 max-w-[calc(100%-24px)] rounded-xl bg-[#233e2c] px-4 py-3 text-[15px] text-white shadow-xl lg:bottom-5">{toast}</p>}
  </div>
}
