// Keep the card inside the visible viewport while the mobile keyboard is open.
function fitViewport(){
 const view=window.visualViewport
 if(!view||view.scale!==1)return
 const card=document.getElementById('memory')
 card.style.setProperty('--visible',view.height+'px')
 card.style.setProperty('--offset',view.offsetTop+'px')
}
fitViewport()
window.visualViewport?.addEventListener('resize',fitViewport)
window.visualViewport?.addEventListener('scroll',fitViewport)
window.addEventListener('pageshow',event=>{if(event.persisted)resume()})
async function shareNoel(){
 const url=location.origin+location.pathname
 if(navigator.share){
  try{await navigator.share({title:document.title,url});return}
  catch(error){if(error.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(url)
  tell('链接已复制')
 }catch{
  window.prompt(tr('复制网址'),url)
 }
}

