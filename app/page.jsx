"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, AudioLines, Check, Compass, Gem, Globe2, Mail, Menu, MonitorSmartphone, ScanLine, X, Zap } from "lucide-react";

import LeadForm from "./lead-form";
import {
  BookFlip,
  DotMatrixReveal,
  GridCollage,
  LiquidDistortion,
  OrbitalScramble,
  RiftTransition,
  WalkthroughZoom,
  WarpedGrid,
} from "./components/signature-motion";

const Sculpture = dynamic(() => import("./sculpture"), {ssr:false, loading:() => <Fallback/>});
const email = "hello@solvexa.dpdns.org";
const links = [["Craft","craft"],["Showcase","showcase"],["Process","process"],["Investment","investment"]];
const concepts = [
  ["Aesthetic & Dental Clinic","From Generic Directory Listing to $4,500+ Implant Inquiries","A private-practice concept built around treatment education and consultation bookings.","clinic"],
  ["Custom Home Builder & Architect","Interactive Portfolio Experience Built to Close High-Ticket Projects","An editorial portfolio that puts materials, details, and completed homes at the center.","builder"],
  ["Premier Local Service Brand","Instant Trust, Sub-Second Load Speed, Automated Lead Capture","A service-brand concept designed to turn local search traffic into qualified inquiries.","service"]
];
const features = [[Zap,"Sub-0.8s Load Speed","A performance target backed by lean assets and global edge delivery."],[MonitorSmartphone,"Mobile-First Luxury UI","An editorial experience crafted for the phone your client reaches for first."],[Compass,"Local Google Visibility","Structured data and service-area content help search engines understand where you work."],[Gem,"Zero Monthly Retainer Trap","One-time studio investment and ownership of your domain and source code."]];
const steps = [["Bespoke Concept First","We design and build a live interactive preview tailored to your business within 48 hours, with zero upfront cost or obligation."],["Precision 5-Day Build","Full multi-page engineering, copywriting, local SEO schema, mobile responsiveness, and instant lead routing."],["Turnkey Launch & 100% Ownership","We deploy on global edge infrastructure and hand over full domain and code ownership."]];
const plans = [
  ["Signature Launch","490",["Bespoke 3-page luxury responsive website","Custom visual direction","Click-to-call and lead capture routing","Local Google SEO foundation","SSL and global edge hosting setup","5-day delivery"]],
  ["Flagship Authority","890",["Up to 6 bespoke pages","Interactive motion and 3D depth accents","Dedicated service-area SEO pages","Booking or calendar integration","Priority 30-day white-glove support"]]
];

function Mark(){return <span className="mark" aria-hidden="true"><AudioLines size={19}/></span>}
function Button({children,href,secondary=false,magnetic=false,onClick}){
  const ref=useRef(null);
  const reduced=useReducedMotion();
  return <a ref={ref} href={href} onClick={onClick} className={secondary?"button secondary":"button gold"} onPointerMove={event=>{
    if(!magnetic||reduced||event.pointerType!=="mouse")return;
    const box=ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx",((event.clientX-box.left-box.width/2)*.12)+"px");
    ref.current.style.setProperty("--my",((event.clientY-box.top-box.height/2)*.2)+"px");
  }} onPointerLeave={()=>{ref.current.style.removeProperty("--mx");ref.current.style.removeProperty("--my");}}>{children}</a>;
}
function Reveal({children,className,delay=0}){
  const reduced=useReducedMotion();
  return <motion.div className={className} initial={false} whileInView={reduced?{}:{y:[24,0],opacity:[.62,1]}} viewport={{once:true,amount:.2}} transition={{duration:.65,delay,ease:[.22,1,.36,1]}}>{children}</motion.div>;
}
function Fallback(){return <div className="fallback" aria-hidden="true"><i/><i/><i/></div>}
class SceneBoundary extends Component {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<Fallback/>:this.props.children}
}
function ShowcaseCard({concept,index}){
  const reduced=useReducedMotion();
  const imgSrc = `/${concept[3]}.webp`;
  return <Reveal delay={index*.08}><article className="concept glass" onPointerMove={event=>{
    if(reduced||event.pointerType!=="mouse")return;
    const card=event.currentTarget;
    const box=card.getBoundingClientRect();
    const x=(event.clientX-box.left)/box.width;
    const y=(event.clientY-box.top)/box.height;
    card.style.setProperty("--tilt-x",((.5-y)*10)+"deg");
    card.style.setProperty("--tilt-y",((x-.5)*10)+"deg");
    card.style.setProperty("--light-x",x*100+"%");
    card.style.setProperty("--light-y",y*100+"%");
  }} onPointerLeave={event=>{event.currentTarget.style.removeProperty("--tilt-x");event.currentTarget.style.removeProperty("--tilt-y");}}>
    {index === 0 ? (
      <DotMatrixReveal src={imgSrc} alt={concept[0]+" concept imagery"} className="concept-photo" />
    ) : index === 1 ? (
      <LiquidDistortion src={imgSrc} alt={concept[0]+" concept imagery"} className="concept-photo" />
    ) : (
      <GridCollage images={["/service.webp","/builder.webp","/clinic.webp"]} alt={concept[0]+" concept imagery"} height={220} />
    )}
    <div className="concept-body"><p className="eyebrow">0{index+1} / {concept[0]}</p><h3>{concept[1]}</h3><p>{concept[2]}</p></div>
  </article></Reveal>;
}

export default function Page(){
  const pointer=useRef({x:0,y:0});
  const [webgl,setWebgl]=useState(false);
  const [sceneVisible,setSceneVisible]=useState(true);
  const [menu,setMenu]=useState(false);
  const [plan,setPlan]=useState("");
  const reduced=useReducedMotion();
  const hero=useRef(null);
  const {scrollYProgress}=useScroll({target:hero,offset:["start start","end start"]});
  const parallax=useTransform(scrollYProgress,[0,1],[0,100]);
  useEffect(()=>{
    const canvas=document.createElement("canvas");
    const gl=canvas.getContext("webgl2");
    if(gl){setWebgl(true);gl.getExtension("WEBGL_lose_context")?.loseContext();}
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setSceneVisible(entry.isIntersecting));
    if (hero.current) observer.observe(hero.current);
    return () => observer.disconnect();
  },[]);
  const {scrollYProgress: readingProgress}=useScroll();
  const progress=useSpring(readingProgress,{stiffness:105,damping:25,mass:.3});
  return <>
    {!reduced && <motion.div className="reading-progress" style={{scaleX:progress}} aria-hidden="true"/>}
    <a href="#main" className="skip">Skip to content</a>
    <header className="nav glass"><a className="wordmark" href="#top"><Mark/>SOLVEXA</a><nav aria-label="Main navigation" className={menu?"links open":"links"}>{links.map(([label,id])=><a onClick={()=>setMenu(false)} key={id} href={"#"+id}>{label}</a>)}</nav><Button href="#contact" magnetic onClick={()=>setMenu(false)}>Request Private Preview</Button><button type="button" className="menu" aria-label={menu?"Close menu":"Open menu"} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></header>
    <main id="main">
      <section id="top" ref={hero} className="hero" onPointerMove={event=>{
        const bounds=event.currentTarget.getBoundingClientRect();
        const x=(event.clientX-bounds.left)/bounds.width;
        const y=(event.clientY-bounds.top)/bounds.height;
        pointer.current={x:x*2-1,y:y*2-1};
        event.currentTarget.style.setProperty("--ambient-x",x*100+"%");
        event.currentTarget.style.setProperty("--scene-x", (x-.5)*24+"deg");
        event.currentTarget.style.setProperty("--scene-y", (.5-y)*16+"deg");
        event.currentTarget.style.setProperty("--ambient-y",y*100+"%");
      }} onPointerLeave={event=>{pointer.current={x:0,y:0};event.currentTarget.style.removeProperty("--scene-x");event.currentTarget.style.removeProperty("--scene-y");}}>
        <WarpedGrid stroke="rgba(212, 175, 55, 0.14)" highlight="rgba(212, 175, 55, 0.28)" />
        <div className="hero-inner shell">
          <motion.div className="scene" style={{y:reduced?0:parallax}} aria-hidden="true"><div className="orbital"/><div className="stage">{webgl&&!reduced?<SceneBoundary><Sculpture pointer={pointer} active={sceneVisible} onContextLost={()=>setWebgl(false)}/></SceneBoundary>:<Fallback/>}</div></motion.div>
          <div className="hero-copy">
            <OrbitalScramble items={["US & EUROPE", "5-DAY DELIVERY", "ZERO RETAINER", "3D INTERACTIVE"]}>
              <p className="eyebrow hero-label">US &amp; EUROPE DIGITAL FLAGSHIPS <span>•</span> 5-DAY BESPOKE DELIVERY</p>
              <motion.h1 initial={false} animate={reduced?{}:{y:[22,0],opacity:[.45,1]}} transition={{duration:.68}}>We Engineer Digital Flagships That <em>Command Instant Authority.</em></motion.h1>
            </OrbitalScramble>
            <p className="lede">Most local businesses lose their highest-paying clients to competitors with a superior online presence. We craft bespoke, 3D-interactive, conversion-engineered websites in 5 days—before you pay a single dollar.</p>
            <div className="actions"><Button href="#contact" magnetic>Claim Your Free Homepage Concept</Button><Button href="#showcase" secondary>Explore The Standard</Button></div>
          </div>
          <div className="hero-foot"><a href="#showcase" aria-label="Scroll to showcase"><ArrowDown size={16}/> Explore the studio</a><span><ScanLine size={15}/> SOLVEXA / MONOLITH</span></div>
        </div>
      </section>
      <section className="section shell" id="showcase">
        <Reveal className="section-head"><div><p className="eyebrow">Selected concepts</p><h2>The Standard <em>We Build.</em></h2></div><p>Three concept studies for businesses where the first impression carries real weight.</p></Reveal>
        <div className="concepts">{concepts.map((concept,index)=><ShowcaseCard key={concept[0]} concept={concept} index={index}/>)}</div>
        <div style={{marginTop:"2.5rem"}}>
          <WalkthroughZoom
            accent="#d4af37"
            dark
            rooms={[
              {zone:"Clinical Flagship",title:"Aesthetic & Dental Concept",description:"Dot-matrix reveal, treatment clarity, and high-ticket consultation booking.",image:"/clinic.webp"},
              {zone:"Spatial Atelier",title:"Custom Home Builder & Architect",description:"Walkthrough zoom and tactile material studies engineered to close flagship projects.",image:"/builder.webp"},
              {zone:"Kinetic Service",title:"Premier Local Service Brand",description:"Sub-second edge delivery, liquid surface polish, and automated lead routing.",image:"/service.webp"}
            ]}
          />
        </div>
      </section>
      <RiftTransition accent="#d4af37" />
      <section className="section craft" id="craft"><div className="shell">
        <Reveal className="section-head"><div><p className="eyebrow">The craft</p><h2>Why High-End <em>Presence Wins.</em></h2></div></Reveal>
        <div className="bento"><article className="glass comparison"><p className="eyebrow">Invisible / outdated businesses</p><h3>Hard to find.<br/>Easy to pass over.</h3><p>A dated directory listing, slow mobile pages, and buried contact information give prospective clients little reason to stay.</p></article>{features.map(([Icon,title,body])=><article className="glass feature" key={title}><Icon size={22}/><h3>{title}</h3><p>{body}</p></article>)}</div>
      </div></section>
      <section className="section shell" id="process"><Reveal><p className="eyebrow">Private client process</p><h2>From First Look <em>to Launch.</em></h2></Reveal><div className="timeline"><motion.div className="timeline-light" aria-hidden="true" initial={false} whileInView={reduced?{}:{scaleX:[0,1]}} viewport={{once:true,amount:.4}} transition={{duration:1,ease:[.22,1,.36,1]}}/>{steps.map(([title,body],index)=><Reveal className="step" key={title} delay={index*.1}><span className="step-index">0{index+1}</span><h3>{title}</h3><p>{body}</p></Reveal>)}</div><div style={{marginTop:"2.25rem"}}><BookFlip title="Solvexa Studio Dossier" subtitle="How We Replace Generic Templates" leftPage="Every prospect receives a live interactive homepage concept within 48 hours—tailored to their brand, market, and services before paying a dollar." rightPage="Built with bespoke motion, local Schema.org SEO, sub-0.8s edge speed, and 100% source code ownership in 5 days." accent="#d4af37" dark /></div></section>
      <section className="section investment" id="investment"><div className="shell">
        <Reveal className="section-head"><div><p className="eyebrow">Transparent investment</p><h2>Built to <em>Be Yours.</em></h2></div><p>Choose the scope that fits your business. Start with a complimentary homepage concept.</p></Reveal>
        <div className="plans">{plans.map(([title,price,items],index)=><article className={"glass plan "+(index?"featured":"")} key={title}>{index===1&&<p className="eyebrow selected">Most Selected</p>}<h3>{title}</h3><p className="price">${price} <span>USD / one-time</span></p><ul>{items.map(item=><li key={item}><Check size={17}/>{item}</li>)}</ul><Button href="#contact" secondary={!index} onClick={()=>setPlan(title)}>Request {index?"Flagship Authority":"Signature Launch"}</Button></article>)}</div>
      </div></section>
      <section className="section shell contact" id="contact">
        <Reveal><p className="eyebrow">Private concierge</p><h2>Request Your <em>Free Concept.</em></h2><blockquote>“Zero risk. See your custom homepage design live before deciding.”</blockquote><a className="email" href={"mailto:"+email}><Mail size={18}/>{email}</a></Reveal>
        <LeadForm plan={plan}/>
      </section>
    </main>
    <footer className="footer"><div className="shell"><div className="footer-top"><a href="#top" className="wordmark"><Mark/>SOLVEXA</a><a href={"mailto:"+email}>{email}</a><span><Globe2 size={16}/> Serving Premier Businesses Across the US &amp; Europe</span></div><p className="watermark" aria-hidden="true">SOLVEXA</p><p className="copyright">© 2026 Solvexa. All Rights Reserved.</p></div></footer>
  </>;
}
