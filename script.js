// LJ HEALTHCARE CENTRE — Frontend demo application
// Data is stored in this browser's localStorage. Use a secure backend for real patient accounts and bookings.

const STORAGE = { users: "ljhc_users_v1", session: "ljhc_session_v1", bookings: "ljhc_bookings_v1" };

const doctors = [
  {id:"kumar",name:"Dr. Kumar",specialty:"General Physician",department:"General Medicine",experience:8,rating:"4.8",fee:"₹500",image:"https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=700&q=80",bio:"Primary care and general health consultations."},
  {id:"john",name:"Dr. John",specialty:"Cardiologist",department:"Cardiology",experience:12,rating:"4.9",fee:"₹800",image:"https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=700&q=80",bio:"Heart health assessment and cardiac consultations."},
  {id:"priya",name:"Dr. Priya",specialty:"Dentist",department:"Dental Care",experience:6,rating:"4.7",fee:"₹400",image:"https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=80",bio:"Preventive dental care and oral health consultations."},
  {id:"meera",name:"Dr. Meera",specialty:"Paediatrician",department:"Paediatrics",experience:10,rating:"4.9",fee:"₹600",image:"https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=80",bio:"Healthcare support for infants, children and adolescents."},
  {id:"arun",name:"Dr. Arun",specialty:"Orthopaedic Specialist",department:"Orthopaedics",experience:11,rating:"4.8",fee:"₹700",image:"https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=700&q=80",bio:"Bone, joint and musculoskeletal consultations."},
  {id:"sara",name:"Dr. Sara",specialty:"Dermatologist",department:"Dermatology",experience:7,rating:"4.8",fee:"₹550",image:"https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=80",bio:"Skin, hair and nail health consultations."}
];

const departments = [
  {name:"General Medicine",icon:"✚",description:"Everyday health concerns, preventive care and general consultations."},
  {name:"Cardiology",icon:"♡",description:"Heart health assessments and specialist cardiac consultations."},
  {name:"Dental Care",icon:"✧",description:"Oral health, dental check-ups and preventive dental care."},
  {name:"Paediatrics",icon:"♧",description:"Dedicated healthcare for babies, children and adolescents."},
  {name:"Orthopaedics",icon:"⌁",description:"Bone, joint, muscle and mobility-related consultations."},
  {name:"Dermatology",icon:"◉",description:"Consultations for skin, hair and nail health."},
  {name:"Neurology",icon:"⌘",description:"Specialist assessment for nervous system concerns."},
  {name:"Women's Health",icon:"♡",description:"Supportive healthcare for women's wellbeing."}
];

const $ = (id) => document.getElementById(id);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let currentUser = null;
let authMode = "login";
let selectedDoctorId = "";
let selectedTime = "";
let appointmentFilter = "all";
let toastTimer;

function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function getUsers(){ return read(STORAGE.users, []); }
function getBookings(){ return read(STORAGE.bookings, []); }
function userKey(){ return currentUser?.email?.toLowerCase() || ""; }
function patientBookings(){ return getBookings().filter(b => b.email === userKey()); }
function showToast(message){
  const toast=$("toast"); toast.textContent=message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2800);
}
function formatDate(dateString, options={day:"numeric",month:"short",year:"numeric"}){
  if(!dateString) return "Not selected";
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("en-IN",options);
}
function todayString(){
  const now=new Date(); const local=new Date(now.getTime()-now.getTimezoneOffset()*60000);
  return local.toISOString().slice(0,10);
}
function doctorById(id){ return doctors.find(d=>d.id===id); }
function renderDepartments(targetId){
  const target=$(targetId); if(!target) return;
  target.innerHTML=departments.map(d=>`<article class="department-card"><div class="department-icon">${d.icon}</div><h3>${escapeHTML(d.name)}</h3><p>${escapeHTML(d.description)}</p></article>`).join("");
}
function doctorCard(d, buttonText="Book appointment"){
  return `<article class="doctor-card"><div class="doctor-photo"><img src="${d.image}" alt="${escapeHTML(d.name)}" loading="lazy"><span class="doctor-badge">${escapeHTML(d.department)}</span></div><div class="doctor-info"><h3>${escapeHTML(d.name)}</h3><div class="doctor-specialty">${escapeHTML(d.specialty)}</div><div class="doctor-meta"><span>${d.experience} years experience</span><span>★ ${d.rating}</span></div><button class="btn btn-outline" data-book-doctor="${d.id}">${buttonText} ↗</button></div></article>`;
}
function renderDoctors(){
  $("publicDoctorGrid").innerHTML=doctors.slice(0,3).map(d=>doctorCard(d)).join("");
  $("dashboardDoctorGrid").innerHTML=doctors.map(d=>doctorCard(d)).join("");
  $("bookingDoctorGrid").innerHTML=doctors.map(d=>`<button type="button" class="booking-doctor ${selectedDoctorId===d.id?"selected":""}" data-select-doctor="${d.id}"><img src="${d.image}" alt="" loading="lazy"><strong>${escapeHTML(d.name)}</strong><small>${escapeHTML(d.specialty)}</small></button>`).join("");
}
function renderMiniDepartments(){
  $("dashboardDepartments").innerHTML=departments.slice(0,4).map(d=>`<div class="mini-dept"><span>${d.icon}</span>${escapeHTML(d.name)}</div>`).join("");
}
function showPublic(){
  $("publicSite").classList.remove("hidden");
  $("siteFooter").classList.remove("hidden");
  $("patientApp").classList.add("hidden");
  $("chatLauncher").classList.remove("hidden");
  $("chatWidget").classList.add("hidden");
  window.scrollTo({top:0,behavior:"smooth"});
}
function showPatientApp(){
  $("publicSite").classList.add("hidden");
  $("siteFooter").classList.add("hidden");
  $("patientApp").classList.remove("hidden");
  $("chatLauncher").classList.add("hidden");
  $("chatWidget").classList.add("hidden");
  updatePatientHeader(); renderDashboard(); showDashPage("overview");
  window.scrollTo({top:0,behavior:"smooth"});
}
function openAuth(mode="login"){
  authMode=mode; updateAuthMode(); $("authView").classList.remove("hidden"); document.body.classList.add("no-scroll");
  $("authForm").reset(); $("authName").value=currentUser?.name||"";
  setTimeout(()=>$("authEmail").focus(),100);
}
function closeAuth(){ $("authView").classList.add("hidden"); document.body.classList.remove("no-scroll"); }
function updateAuthMode(){
  const register=authMode==="register";
  $("authTitle").textContent=register?"Create your account.":"Welcome back.";
  $("authSubtitle").textContent=register?"Create a patient account to manage your appointments.":"Sign in to manage your healthcare appointments.";
  $("nameField").classList.toggle("hidden",!register);
  $("authName").required=register;
  $("authSubmit").innerHTML=register?"Create account ↗":"Sign in ↗";
  $("authSwitchText").innerHTML=register?'Already registered? <button id="switchAuth" type="button">Sign in</button>':'New to LJ Healthcare? <button id="switchAuth" type="button">Create an account</button>';
  $("switchAuth").addEventListener("click",()=>{authMode=register?"login":"register";updateAuthMode();});
}
function handleAuth(event){
  event.preventDefault();
  const email=$("authEmail").value.trim().toLowerCase();
  const password=$("authPassword").value;
  const users=getUsers();
  if(authMode==="register"){
    const name=$("authName").value.trim();
    if(!name){showToast("Please enter your name.");return;}
    if(users.some(u=>u.email===email)){showToast("An account with this email already exists.");return;}
    const user={name,email,password,phone:""};
    users.push(user);write(STORAGE.users,users);currentUser={...user};write(STORAGE.session,{email});
    closeAuth();showPatientApp();showToast("Your demo patient account is ready.");
  }else{
    let user=users.find(u=>u.email===email&&u.password===password);
    if(!user && email==="admin@ljhealthcare.demo" && password==="Admin@123"){
      user={name:"LJ Administrator",email, password, phone:"",role:"admin"};
      users.push(user);write(STORAGE.users,users);
    }
    if(!user){showToast("Account not found. Register first or check your details.");return;}
    currentUser={...user};write(STORAGE.session,{email});
    closeAuth();showPatientApp();showToast("Welcome back, "+user.name.split(" ")[0]+".");
  }
}
function logout(){
  localStorage.removeItem(STORAGE.session);currentUser=null;showPublic();showToast("You have been logged out.");
}
function requireLogin(action){
  if(!currentUser){openAuth("login");showToast("Please sign in to continue.");return;}
  if(action==="book") showDashPage("book");
}
function showDashPage(page){
  document.querySelectorAll(".dash-page").forEach(el=>el.classList.toggle("active",el.id===`page-${page}`));
  document.querySelectorAll(".dash-link[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  const titles={overview:"Overview",book:"Book appointment",appointments:"My appointments",doctors:"Find a doctor",profile:"My profile",smartcare:"LJ SmartCare Assistant",admin:"SmartCare rule management"};
  $("dashboardPageTitle").textContent=titles[page]||"Patient portal";
  $("dashboardSidebar").classList.remove("open");
  if(page==="book"){renderDoctors();updateBookingSummary();}
  if(page==="appointments")renderAppointments();
  if(page==="profile")fillProfile();
  if(page==="smartcare")initDashboardSmartCare();
  if(page==="admin"){if(currentUser?.role!=="admin"){showDashPage("overview");showToast("Administrator access is required.");return;}renderAdminRules();}
  window.scrollTo({top:0,behavior:"smooth"});
}
function updatePatientHeader(){
  const name=currentUser?.name||"Patient";const initial=name.trim().charAt(0).toUpperCase()||"P";
  $("topUserName").textContent=name;$("welcomeName").textContent=name.split(" ")[0];
  $("userAvatar").textContent=initial;$("profileAvatar").textContent=initial;
  $("topUserRole").textContent=currentUser?.role==="admin"?"Administrator":"Patient account";
  $("adminNavLink").classList.toggle("hidden",currentUser?.role!=="admin");
}
function appointmentStatus(b){
  if(b.status==="cancelled")return "cancelled";
  return b.date<todayString()?"past":"upcoming";
}
function appointmentCard(b,allowCancel=true){
  const d=doctorById(b.doctorId);
  const status=appointmentStatus(b);
  const day=new Date(`${b.date}T12:00:00`).toLocaleDateString("en-IN",{day:"2-digit"});
  const month=new Date(`${b.date}T12:00:00`).toLocaleDateString("en-IN",{month:"short"});
  const label=status==="cancelled"?"Cancelled":status==="past"?"Past":"Confirmed";
  return `<article class="appointment-card"><div class="appointment-datebox"><strong>${day}</strong><small>${month}</small></div><div class="appointment-details"><h3>${escapeHTML(d?.name||b.doctorName)}</h3><p>${escapeHTML(d?.specialty||"Doctor")} · ${escapeHTML(b.patientName)}</p><div class="appointment-tags"><span>◷ ${escapeHTML(b.time)}</span><span>▦ ${formatDate(b.date)}</span></div></div><div class="appointment-actions"><span class="status-pill ${status}">${label}</span>${allowCancel&&status==="upcoming"?`<button class="small-action" data-cancel="${b.id}">Cancel booking</button>`:""}</div></article>`;
}
function renderDashboard(){
  const bookings=patientBookings();const active=bookings.filter(b=>b.status!=="cancelled");
  const upcoming=active.filter(b=>appointmentStatus(b)==="upcoming");
  const past=active.filter(b=>appointmentStatus(b)==="past");
  $("statTotal").textContent=bookings.length;$("statUpcoming").textContent=upcoming.length;$("statPast").textContent=past.length;
  upcoming.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  $("overviewAppointments").innerHTML=upcoming.length?upcoming.slice(0,3).map(b=>appointmentCard(b)).join(""):`<div class="empty-state"><strong>No upcoming appointments</strong>Your next step to better health can start here.<br><br><button class="btn btn-primary" data-goto="book">Book an appointment</button></div>`;
  renderMiniDepartments();
}
function renderAppointments(){
  let list=patientBookings().sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  if(appointmentFilter==="upcoming")list=list.filter(b=>appointmentStatus(b)==="upcoming");
  if(appointmentFilter==="past")list=list.filter(b=>appointmentStatus(b)==="past"||b.status==="cancelled");
  $("allAppointments").innerHTML=list.length?list.map(b=>appointmentCard(b)).join(""):`<div class="empty-state"><strong>No appointments to show</strong>Appointments you book will appear here.</div>`;
}
function fillProfile(){
  $("profileName").value=currentUser?.name||"";
  $("profileEmail").value=currentUser?.email||"";
  $("profilePhone").value=currentUser?.phone||"";
}
function saveProfile(event){
  event.preventDefault();
  const users=getUsers();const idx=users.findIndex(u=>u.email===userKey());
  if(idx<0)return;
  users[idx].name=$("profileName").value.trim();users[idx].phone=$("profilePhone").value.trim();
  write(STORAGE.users,users);currentUser={...users[idx]};write(STORAGE.session,{email:userKey()});
  updatePatientHeader();showToast("Profile updated successfully.");
}
function selectDoctor(id){
  selectedDoctorId=id;selectedTime="";renderDoctors();generateSlots();updateBookingSummary();
}
function generateSlots(){
  const date=$("bookingDate").value;
  const box=$("timeSlots");
  if(!selectedDoctorId||!date){box.innerHTML='<span class="slot-hint">Select a doctor and date to see slots.</span>';return;}
  if(date<todayString()){box.innerHTML='<span class="slot-hint">Please choose today or a future date.</span>';return;}
  const times=["09:00 AM","10:00 AM","11:00 AM","12:00 PM","04:00 PM","05:00 PM","06:00 PM"];
  const taken=getBookings().filter(b=>b.doctorId===selectedDoctorId&&b.date===date&&b.status!=="cancelled").map(b=>b.time);
  box.innerHTML=times.map(t=>`<button type="button" class="slot-button ${selectedTime===t?"selected":""}" data-time="${t}" ${taken.includes(t)?"disabled":""}>${t}</button>`).join("");
  if(taken.length===times.length)box.innerHTML+='<span class="slot-hint">All demo slots are booked for this date.</span>';
}
function updateBookingSummary(){
  const d=doctorById(selectedDoctorId);
  $("summaryDoctor").textContent=d?d.name:"Not selected";
  $("summaryDate").textContent=$("bookingDate").value?formatDate($("bookingDate").value):"Not selected";
  $("summaryTime").textContent=selectedTime||"Not selected";
}
function submitBooking(event){
  event.preventDefault();
  if(!currentUser){openAuth("login");return;}
  const date=$("bookingDate").value;
  const name=$("patientName").value.trim();
  const age=Number($("patientAge").value);
  const phone=$("patientPhone").value.trim();
  const problem=$("patientProblem").value.trim();
  if(!selectedDoctorId){showToast("Please select a doctor.");return;}
  if(!date||date<todayString()){showToast("Please choose a valid appointment date.");return;}
  if(!selectedTime){showToast("Please select an available time slot.");return;}
  if(!name||!Number.isInteger(age)||age<1||age>120||!phone||!problem){showToast("Please complete all patient details.");return;}
  const all=getBookings();
  const conflict=all.some(b=>b.doctorId===selectedDoctorId&&b.date===date&&b.time===selectedTime&&b.status!=="cancelled");
  if(conflict){showToast("That time slot has just been taken. Please choose another.");generateSlots();return;}
  const doctor=doctorById(selectedDoctorId);
  all.push({id:`LJ${Date.now()}${Math.floor(Math.random()*1000)}`,email:userKey(),doctorId:selectedDoctorId,doctorName:doctor.name,date,time:selectedTime,patientName:name,age,phone,problem,status:"confirmed",createdAt:new Date().toISOString()});
  write(STORAGE.bookings,all);
  $("bookingForm").reset();selectedTime="";renderDoctors();generateSlots();updateBookingSummary();renderDashboard();showDashPage("appointments");
  showToast("Appointment request saved. Your reference is "+all[all.length-1].id+".");
}
function cancelBooking(id){
  const all=getBookings();const booking=all.find(b=>b.id===id&&b.email===userKey());
  if(!booking)return;
  if(!confirm("Are you sure you want to cancel this appointment?"))return;
  booking.status="cancelled";write(STORAGE.bookings,all);renderDashboard();renderAppointments();showToast("Appointment cancelled.");
}
function openChat(){ $("chatWidget").classList.remove("hidden");$("chatInput").focus(); }
function addChatMessage(message,type){
  const div=document.createElement("div");div.className=type==="user"?"user-message":"bot-message";div.textContent=message;$("chatMessages").appendChild(div);$("chatMessages").scrollTop=$("chatMessages").scrollHeight;
}
function chatReply(message){
  const result = LJSmartCare.process(message, {language:smartCareLanguage, user:currentUser, doctors, departments, bookings:getBookings()});
  if(result.doctorId && currentUser){
    // Offer navigation rather than silently changing a patient's booking.
    result.response += "\\n\\nYou can open Book appointment to choose this doctor.";
  }
  return result.response;
}


// ---------------- LJ SMARTCARE LEVEL 2 ----------------
let smartCareLanguage = "en";
const SMARTCARE_RULES_KEY = "ljhc_smartcare_rules_v2";
const defaultSmartCareRules = window.LJ_SMARTCARE_DEFAULT_RULES || [];
function smartCareRules(){return read(SMARTCARE_RULES_KEY,null)||defaultSmartCareRules;}
function saveSmartCareRules(rules){write(SMARTCARE_RULES_KEY,rules);}
function smartCareEmergency(message){
 const terms=["emergency","severe chest pain","can't breathe","cannot breathe","difficulty breathing","unconscious","not waking","heavy bleeding","stroke","suicidal","overdose","விபத்து","மூச்சு விட முடியவில்லை","மயக்கம்","கடுமையான மார்பு வலி","அதிக இரத்தப்போக்கு"];
 const m=message.toLowerCase();return terms.some(t=>m.includes(t));
}
function smartCareLanguageText(rule,lang){
 if(rule.response && typeof rule.response==="object")return rule.response[lang]||rule.response.en||"";
 return rule.response||"";
}
function processSmartCare(message,context={}){
 const m=String(message||"").toLowerCase().trim(),lang=smartCareLanguage;
 if(!m)return {response:"Please enter a question.",doctorId:null};
 if(smartCareEmergency(m)){
  return {emergency:true,response:lang==="ta"?"இது அவசரநிலையாக இருக்கலாம். உடனடியாக உங்கள் உள்ளூர் அவசர எண்ணை அழைக்கவும் அல்லது அருகிலுள்ள அவசர சிகிச்சைப் பிரிவுக்குச் செல்லவும். இந்த உதவியாளர் அவசர நிலையை மதிப்பிட முடியாது.":"This may be an emergency. Call your local emergency number now or go to the nearest emergency department. Do not wait for this assistant. I cannot assess or triage emergencies.",doctorId:null};
 }
 const rules=smartCareRules().filter(r=>r.enabled!==false).sort((a,b)=>(Number(b.priority)||0)-(Number(a.priority)||0));
 const matches=window.LJSmartCareEngine.matches(m,rules);
 if(matches.length){
  const best=matches[0],d=doctors.find(x=>x.id===best.doctorId);
  let response=smartCareLanguageText(best,lang);
  if(lang==="ta")response+="\\n\\nமருத்துவரைத் தேர்வு செய்து முன்பதிவு செய்யலாம்.";
  else response+="\\n\\nYou may review the suggested doctor and book a consultation.";
  if(d)response+=`\\n\\nSuggested doctor: ${d.name} — ${d.department}.`;
  return {response,department:best.department,doctorId:best.doctorId,ruleId:best.id,matches:matches.length};
 }
 if(/book|appointment|reserve|முன்பதிவு|நேரம்/.test(m))return {response:lang==="ta"?"முன்பதிவு செய்ய நோயாளர் கணக்கில் உள்நுழைந்து மருத்துவர், தேதி மற்றும் நேரத்தைத் தேர்வு செய்து விவரங்களைச் சமர்ப்பிக்கவும்.":"To book: sign in, open Book appointment, choose a doctor, date and available time, complete patient details and submit.",action:"book"};
 if(/cancel|reschedule|ரத்து|மாற்ற/.test(m))return {response:lang==="ta"?"உங்கள் நோயாளர் டாஷ்போர்டில் 'My appointments' பகுதியில் முன்பதிவைப் பார்க்கவும். ரத்து செய்வதற்கு அங்கு உள்ள Cancel booking-ஐத் தேர்வு செய்யவும்.":"Open My appointments in your patient dashboard. You can review your bookings and cancel an upcoming demo appointment there.",action:"appointments"};
 if(/status|reference|booking id|track|நிலை/.test(m)){
  const id=(m.match(/lj[a-z0-9]+/i)||[])[0];
  const mine=(context.bookings||[]).filter(b=>!context.user||b.email===context.user.email);
  const found=id?mine.find(b=>b.id.toLowerCase()===id.toLowerCase()):null;
  return {response:found?`Booking ${found.id}: ${found.status}. Doctor: ${found.doctorName||doctorById(found.doctorId)?.name||"Doctor"}, date: ${found.date}, time: ${found.time}.`:lang==="ta"?"முன்பதிவு நிலையைப் பார்க்க உங்கள் முன்பதிவு குறியீட்டை உள்ளிடவும்.":"Enter your booking reference (for example, LJ...) to check its status. You can also view all bookings under My appointments.",action:"appointments"};
 }
 if(/department|speciality|specialty|பிரிவு/.test(m))return {response:lang==="ta"?"எங்கள் பிரிவுகள்: பொது மருத்துவம், இதயவியல், பல் மருத்துவம், குழந்தை மருத்துவம், எலும்பியல் மற்றும் தோல் மருத்துவம்.":"Our departments include General Medicine, Cardiology, Dental Care, Paediatrics, Orthopaedics, Dermatology, Neurology and Women's Health."};
 if(/hello|hi|வணக்கம்/.test(m))return {response:lang==="ta"?"வணக்கம்! LJ SmartCare-க்கு வரவேற்கிறோம். எந்தப் பிரிவு, மருத்துவர் அல்லது முன்பதிவு உதவி வேண்டும்?":"Hello! Welcome to LJ SmartCare. I can help with departments, doctor discovery, booking steps and appointment information."};
 return {response:lang==="ta"?"மருத்துவமனைப் பிரிவுகள், மருத்துவர் விவரங்கள் அல்லது முன்பதிவு குறித்து கேளுங்கள். அறிகுறிகளை வைத்து நோயறிதல் செய்ய முடியாது; மருத்துவ ஆலோசனைக்கு மருத்துவரை அணுகவும்.":"I can help with departments, doctor recommendations, booking steps, cancellations and hospital FAQs. I cannot diagnose symptoms. Please consult a qualified healthcare professional for medical advice."};
}
const LJSmartCare={process:processSmartCare};
function setSmartCareLanguage(){
 smartCareLanguage=smartCareLanguage==="en"?"ta":"en";
 if($("publicLangToggle"))$("publicLangToggle").textContent=smartCareLanguage==="en"?"தமிழ்":"English";
 if($("dashboardLangToggle"))$("dashboardLangToggle").textContent=smartCareLanguage==="en"?"தமிழ்":"English";
 showToast(smartCareLanguage==="ta"?"தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது":"English selected");
}
function addToSmartCare(containerId,message,type){
 const box=$(containerId);if(!box)return;
 const node=document.createElement("div");node.className=type==="user"?"user-message":"bot-message";node.textContent=message;box.appendChild(node);box.scrollTop=box.scrollHeight;
}
function smartCareHandle(message,containerId){
 const result=processSmartCare(message,{language:smartCareLanguage,user:currentUser,doctors,departments,bookings:getBookings()});
 addToSmartCare(containerId,result.response,"bot");
 if(result.doctorId && currentUser){
  const d=doctors.find(x=>x.id===result.doctorId);
  if(d){const b=document.createElement("button");b.className="btn btn-soft smartcare-action";b.textContent="Book "+d.name;b.addEventListener("click",()=>{showDashPage("book");selectDoctor(d.id);});$(containerId).appendChild(b);}
 }
 if(result.action==="book"&&currentUser){const b=document.createElement("button");b.className="btn btn-soft smartcare-action";b.textContent="Open booking";b.addEventListener("click",()=>showDashPage("book"));$(containerId).appendChild(b);}
 if(result.action==="appointments"&&currentUser){const b=document.createElement("button");b.className="btn btn-soft smartcare-action";b.textContent="My appointments";b.addEventListener("click",()=>showDashPage("appointments"));$(containerId).appendChild(b);}
}
function initDashboardSmartCare(){
 const box=$("dashboardSmartcareMessages");
 if(box&&!box.dataset.ready){box.dataset.ready="1";}
}
function renderAdminRules(){
 if(currentUser?.role!=="admin")return;
 $("ruleDepartment").innerHTML=departments.map(d=>`<option>${escapeHTML(d.name)}</option>`).join("");
 $("ruleDoctor").innerHTML='<option value="">No doctor suggestion</option>'+doctors.map(d=>`<option value="${d.id}">${escapeHTML(d.name)} — ${escapeHTML(d.department)}</option>`).join("");
 const rules=smartCareRules();$("ruleCount").textContent=`${rules.length} rules`;
 $("adminRulesList").innerHTML=rules.map(r=>`<article class="admin-rule-item"><strong>${escapeHTML(r.name)} <span class="status-pill ${r.enabled===false?"cancelled":""}">${r.enabled===false?"Disabled":"Enabled"}</span></strong><small>${escapeHTML(r.department)} · Priority ${Number(r.priority)||0}<br>${escapeHTML((r.keywords||[]).join(", "))}</small><div class="admin-rule-actions"><button type="button" data-edit-rule="${escapeHTML(r.id)}">Edit</button><button type="button" data-toggle-rule="${escapeHTML(r.id)}">${r.enabled===false?"Enable":"Disable"}</button><button type="button" class="danger" data-delete-rule="${escapeHTML(r.id)}">Delete</button></div></article>`).join("");
}
function clearRuleForm(){ $("ruleForm").reset();$("ruleId").value="";$("ruleFormTitle").textContent="Add a rule";$("rulePriority").value=10;$("ruleEnabled").checked=true; }
function editSmartCareRule(id){
 if(currentUser?.role!=="admin")return;
 const r=smartCareRules().find(x=>x.id===id);if(!r)return;
 $("ruleId").value=r.id;$("ruleName").value=r.name;$("ruleDepartment").value=r.department;$("ruleDoctor").value=r.doctorId||"";
 $("ruleKeywords").value=(r.keywords||[]).join(", ");$("rulePriority").value=r.priority||10;$("ruleLanguage").value=r.language||"both";
 $("ruleResponse").value=typeof r.response==="string"?r.response:(r.response?.en||"");$("ruleEnabled").checked=r.enabled!==false;$("ruleFormTitle").textContent="Edit rule";
 $("ruleForm").scrollIntoView({behavior:"smooth",block:"start"});
}
function toggleSmartCareRule(id){const rules=smartCareRules().map(r=>r.id===id?{...r,enabled:r.enabled===false}:r);saveSmartCareRules(rules);renderAdminRules();}
function deleteSmartCareRule(id){if(!confirm("Delete this rule?"))return;saveSmartCareRules(smartCareRules().filter(r=>r.id!==id));renderAdminRules();}

document.addEventListener("click",event=>{
  const bookButton=event.target.closest("[data-book-doctor]");
  if(bookButton){requireLogin("book");if(currentUser){selectDoctor(bookButton.dataset.bookDoctor);showDashPage("book");}return;}
  const choose=event.target.closest("[data-select-doctor]");
  if(choose){selectDoctor(choose.dataset.selectDoctor);return;}
  const slot=event.target.closest("[data-time]");
  if(slot&&!slot.disabled){selectedTime=slot.dataset.time;generateSlots();updateBookingSummary();return;}
  const cancel=event.target.closest("[data-cancel]");
  if(cancel){cancelBooking(cancel.dataset.cancel);return;}
  const goto=event.target.closest("[data-goto]");
  if(goto){showDashPage(goto.dataset.goto);return;}
  const page=event.target.closest(".dash-link[data-page]");
  if(page){showDashPage(page.dataset.page);return;}
  const publicPrompt=event.target.closest("[data-public-prompt]");
  if(publicPrompt){$("chatInput").value=publicPrompt.dataset.publicPrompt;$("chatForm").requestSubmit();return;}
  const smartPrompt=event.target.closest("[data-smart-prompt]");
  if(smartPrompt){$("dashboardSmartcareInput").value=smartPrompt.dataset.smartPrompt;$("dashboardSmartcareForm").requestSubmit();return;}
  const editRule=event.target.closest("[data-edit-rule]");
  if(editRule){editSmartCareRule(editRule.dataset.editRule);return;}
  const toggleRule=event.target.closest("[data-toggle-rule]");
  if(toggleRule){toggleSmartCareRule(toggleRule.dataset.toggleRule);return;}
  const deleteRule=event.target.closest("[data-delete-rule]");
  if(deleteRule){deleteSmartCareRule(deleteRule.dataset.deleteRule);return;}
  const filter=event.target.closest("[data-filter]");
  if(filter){appointmentFilter=filter.dataset.filter;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x===filter));renderAppointments();}
});
$("navLoginBtn").addEventListener("click",()=>openAuth("login"));
$("navBookBtn").addEventListener("click",()=>requireLogin("book"));
$("heroBookBtn").addEventListener("click",()=>requireLogin("book"));
$("ctaBookBtn").addEventListener("click",()=>requireLogin("book"));
$("footerLoginBtn").addEventListener("click",()=>openAuth("login"));
$("footerBookBtn").addEventListener("click",()=>requireLogin("book"));
$("allDoctorsBtn").addEventListener("click",()=>{document.querySelector("#doctors").scrollIntoView({behavior:"smooth"});});
$("authClose").addEventListener("click",closeAuth);
$("authView").addEventListener("click",e=>{if(e.target===$("authView"))closeAuth();});
$("authForm").addEventListener("submit",handleAuth);
$("bookingDate").min=todayString();
$("bookingDate").addEventListener("change",()=>{selectedTime="";generateSlots();updateBookingSummary();});
$("bookingForm").addEventListener("submit",submitBooking);
$("profileForm").addEventListener("submit",saveProfile);
$("logoutBtn").addEventListener("click",logout);
$("mobileDashMenu").addEventListener("click",()=>$("dashboardSidebar").classList.toggle("open"));
$("menuToggle").addEventListener("click",()=>{const open=$("mainNav").classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open));});
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{$("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false");}));
$("contactForm").addEventListener("submit",e=>{e.preventDefault();showToast("Thank you. Connect this form to a backend to receive enquiries.");e.target.reset();});
$("chatLauncher").addEventListener("click",openChat);
$("chatClose").addEventListener("click",()=>$("chatWidget").classList.add("hidden"));
$("chatForm").addEventListener("submit",e=>{
  e.preventDefault();const input=$("chatInput");const message=input.value.trim();if(!message)return;
  addChatMessage(message,"user");addChatMessage(chatReply(message),"bot");input.value="";
});
$("publicLangToggle").addEventListener("click",setSmartCareLanguage);
$("dashboardLangToggle").addEventListener("click",setSmartCareLanguage);
$("dashboardSmartcareForm").addEventListener("submit",e=>{
 e.preventDefault();const input=$("dashboardSmartcareInput");const message=input.value.trim();if(!message)return;
 addToSmartCare("dashboardSmartcareMessages",message,"user");smartCareHandle(message,"dashboardSmartcareMessages");input.value="";
});
$("ruleForm").addEventListener("submit",e=>{
 e.preventDefault();if(currentUser?.role!=="admin"){showToast("Administrator access required.");return;}
 const oldId=$("ruleId").value;const id=oldId||("SC-CUSTOM-"+Date.now());
 const responseText=$("ruleResponse").value.trim();
 const rule={id,name:$("ruleName").value.trim(),department:$("ruleDepartment").value,doctorId:$("ruleDoctor").value,
  keywords:$("ruleKeywords").value.split(",").map(x=>x.trim()).filter(Boolean),priority:Number($("rulePriority").value)||1,
  language:$("ruleLanguage").value,enabled:$("ruleEnabled").checked,response:{en:responseText,ta:responseText}};
 const rules=smartCareRules();const index=rules.findIndex(r=>r.id===id);if(index>=0)rules[index]=rule;else rules.push(rule);
 saveSmartCareRules(rules);clearRuleForm();renderAdminRules();showToast("SmartCare rule saved.");
});
$("resetRuleForm").addEventListener("click",clearRuleForm);
$("currentYear").textContent=new Date().getFullYear();

// Highlight public navigation section while scrolling.
const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.getAttribute("href")===`#${entry.target.id}`));}});
},{rootMargin:"-35% 0px -55% 0px"});
document.querySelectorAll("main section[id]").forEach(section=>observer.observe(section));

renderDepartments("departmentGrid");renderDoctors();renderMiniDepartments();
const savedSession=read(STORAGE.session,null);
if(savedSession?.email){
  const user=getUsers().find(u=>u.email===savedSession.email);
  if(user){currentUser={...user};showPatientApp();}
  else localStorage.removeItem(STORAGE.session);
}
