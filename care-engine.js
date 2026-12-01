// Small reusable rule engine helper. The app-level admin can edit the browser-stored rules.
window.LJSmartCareEngine = {
 normalize(input){ return String(input||"").toLocaleLowerCase().normalize("NFC").trim(); },
 matches(message,rules){
  const text=this.normalize(message);
  return (rules||[]).filter(rule=>rule.enabled!==false)
   .map(rule=>({...rule,matchedKeywords:(rule.keywords||[]).filter(word=>text.includes(this.normalize(word)))}))
   .filter(rule=>rule.matchedKeywords.length>0)
   .sort((a,b)=>(Number(b.priority)||0)-(Number(a.priority)||0));
 }
};