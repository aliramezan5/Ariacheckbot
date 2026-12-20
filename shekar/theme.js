;(() => {
 const key='shekar.mashhad.theme'
 const root=document.documentElement
 const system=window.matchMedia('(prefers-color-scheme: dark)')
 const meta=document.querySelector('meta[name="theme-color"]')
 let mode
 try { mode=localStorage.getItem(key) } catch {}
 function apply(){
  const dark=mode==='dark'||(mode!=='light'&&system.matches)
  root.dataset.theme=dark?'dark':'light'
  meta.content=dark?'#101b20':'#00554b'
  const toggle=document.getElementById('nightMode')
  if(toggle){
   toggle.setAttribute('aria-pressed',String(dark))
   toggle.title=dark?'روشن کردن صفحه':'فعال کردن تم شب'
  }
 }
 apply()
 document.addEventListener('DOMContentLoaded',()=>{
  const toggle=document.getElementById('nightMode')
  toggle.addEventListener('click',()=>{
   mode=root.dataset.theme==='dark'?'light':'dark'
   apply()
   try{localStorage.setItem(key,mode)}catch{}
  })
  apply()
 })
 if(system.addEventListener)system.addEventListener('change',apply)
 else system.addListener(apply)
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){mode=e.newValue;apply()}})
})()
