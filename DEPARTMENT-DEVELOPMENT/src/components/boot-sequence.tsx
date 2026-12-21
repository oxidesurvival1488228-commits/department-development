"use client";
import { useEffect, useState } from "react";
export function BootSequence(){
 const [active,setActive]=useState(false);
 const [done,setDone]=useState(false);
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setDone(true);return;}
  if(sessionStorage.getItem("department-boot-seen")){setDone(true);return;}
  setActive(true);
  const finish=window.setTimeout(()=>{setActive(false);setDone(true);sessionStorage.setItem("department-boot-seen","1");},1650);
  return ()=>window.clearTimeout(finish);
 },[]);
 if(done||!active)return null;
 return <div className="boot-sequence" role="status" aria-label="Загрузка DEPARTMENT"><div className="boot-grid"/><div className="boot-mark"><span>D</span><i/><i/><i/></div><div className="boot-wordmark">DEPARTMENT<small>DEVELOPMENT SYSTEM</small></div><div className="boot-status"><span>INITIALIZING WORKSPACE</span><b>ONLINE</b></div><div className="boot-progress"><i/></div></div>;
}
