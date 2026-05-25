var e=Object.defineProperty,t=(e,t)=>()=>(e&&(t=e(e=0)),t),n=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t),e=null),t.exports),r=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var i=n((()=>{window.TEA_SPILL_CONFIG={SUPABASE_URL:`https://zcxpcozoblyjwquqnwoc.supabase.co`,SUPABASE_KEY:`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjeHBjb3pvYmx5andxdXFud29jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4NDU3MzQsImV4cCI6MjA5MTQyMTczNH0.WC77QdODgBNYXtRjl3EEjnzMJgsPP38dwwZtjyPHPsE`,ALLOW_INSECURE_DB_FALLBACK:!1,MOBILE_OTA_MODE:`hybrid`,MOBILE_REMOTE_APP_URL:`https://spill-wise.netlify.app/app.html`,MOBILE_REMOTE_BOOT_TIMEOUT_MS:2500}})),a=r({ALIASES_ADJECTIVES:()=>C,ALIASES_NOUNS:()=>w,ALIAS_EMOJIS:()=>T,CATEGORIES:()=>x,DAILY_CHALLENGES:()=>E,DEFAULT_COLLEGES:()=>O,DEPARTMENTS:()=>b,INDIAN_STATES:()=>y,MOCK_CHANNELS:()=>H,MOCK_GROUPS:()=>V,MOCK_PAGES:()=>B,MOCK_SPILLS:()=>z,REACTIONS:()=>S,REACTION_GIFS:()=>D});function o(e,t){return e[t%e.length]}function s(e,t,n){let r=n-t+1;return t+(e*37+11)%r}function c(e){return`${o(C,e+3)}${o(w,e+9)}${String(s(e+17,11,99))}`}function l(e){let t=s(e+5,0,3),n=[];for(let r=0;r<t;r++){let t=e+r*13;n.push({id:`mock-comment-${e}-${r+1}`,alias:`Anon${s(t,100,999)}`,alias_emoji:o(T,t+1),body:o(M,t+2),time:`${s(t+3,1,22)}h ago`})}return n}function u(e){let t=e%4;return t===0?`${s(e+1,3,58)}m ago`:t===1?`${s(e+2,1,23)}h ago`:t===2?`${s(e+3,1,6)}d ago`:`${s(e+4,1,3)}w ago`}function d(e,t,n){let r=t*1e3+n,i=n%2==0?`company`:`campus`,a=k[i],d=o(a,r+7),f=N[e.id]||N.confession,p=`${o(f.title,r+10)} (${n+1}/50)`,m=[o(f.setup,r+20),o(f.twist,r+30),o(f.ending,r+40),`Fake reference: ${o(j,r+50)}.`,`Context: ${i===`company`?`Company employees anonymous circle`:`Campus anonymous circle`}.`,`Mock content notice: Fully fictional, anonymized, and generated for platform seeding.`].join(`

`);return{id:`mock-${e.id}-${String(n+1).padStart(2,`0`)}`,userId:null,title:p,body:m,category:e.id,collegeId:d.id,collegeName:d.name,department:i===`company`?`Anonymous Team`:`Anonymous Department`,section:i===`company`?`Confidential Shift`:`Anonymous Year`,sourceType:i,sourceLabel:d.name,alias:c(r+60),aliasEmoji:o(T,r+70),mediaUrls:[],reactions:{sip:s(r+80,20,440),fire:s(r+90,10,380),shook:s(r+100,5,240),dead:s(r+110,4,210),cap:s(r+120,0,120)},comments:l(r+130),timeAgo:u(r+140),selfDestruct:r%11==0,createdAt:Date.now()-s(r+150,1,45)*36e5}}function f(){let e=[];return x.forEach((t,n)=>{for(let r=0;r<A;r++)e.push(d(t,n,r))}),e}function p(e,t){return I.find(t=>t.id===e)||o(I,t)}function m(){return L.map((e,t)=>{let n=2e5+t*67,r=p(e.topicId,n+1);return{id:e.id,name:e.name,desc:`${e.desc} Trending topic: ${r.label.toLowerCase()}.`,icon:e.icon,followers:s(n+2,2800,98e3),posts:P,tags:[r.id,e.tech?`tech`:`culture`]}})}function h(e,t){let n=[];for(let r=0;r<6;r++){let i=26e4+t*90+r,a=p(e.topicId,i+1);n.push({alias:`Anon${s(i+2,100,999)}`,emoji:o(T,i+3),body:`${o(R,i+4)} around ${a.label.toLowerCase()}.`,time:u(i+5)})}return n}function g(){return ie.map((e,t)=>{let n=3e5+t*73,r=p(e.topicId,n+1);return{id:e.id,name:e.name,desc:`${e.desc} Theme: ${r.label.toLowerCase()}.`,icon:e.icon,type:e.type,members:s(n+2,900,32e3),messages:h(e,t),tags:[r.id,e.tech?`tech`:`community`]}})}function _(e,t,n){let r=36e4+t*160+n,i=p(e.topicId,r+1);return{title:`${o(oe,r+2)}: ${i.label}`,body:[`${i.focus}.`,`${o(R,r+3)}.`,`Fake reference: ${o(j,r+4)}.`,`Mock broadcast notice: fictional, anonymized seed content only.`].join(` `),time:u(r+5)}}function ee(e,t){let n=[];for(let r=0;r<F;r++)n.push(_(e,t,r));return n}function te(){return ae.map((e,t)=>{let n=42e4+t*83,r=p(e.topicId,n+1);return{id:e.id,name:e.name,desc:`${e.desc} Focus: ${r.label.toLowerCase()}.`,icon:e.icon,subscribers:s(n+2,1800,76e3),broadcasts:ee(e,t),tags:[r.id,e.tech?`tech`:`signal`]}})}function v(e,t,n,r){let i=5e5+n*200+r,a=r%2==0?`company`:`campus`,d=k[a],f=o(d,i+1),m=o(x,i+2),h=p(t.topicId,i+3),g=e===`page`?`Page Spill`:`Group Spill`,_=[`${e===`page`?`Page context`:`Group context`}: ${t.name}.`,`Trend topic: ${h.label} (${h.focus}).`,`${o(R,i+4)}.`,`Fake reference: ${o(j,i+5)}.`,`Source blend: ${a===`company`?`Company employees anonymous circle`:`Campus anonymous circle`}.`,`Mock content notice: fictional, anonymous, and generated for seeding only.`].join(`

`);return{id:`mock-${e}-${t.id}-${String(r+1).padStart(2,`0`)}`,userId:null,title:`${g}: ${h.label} #${r+1}`,body:_,category:m.id,collegeId:f.id,collegeName:f.name,department:a===`company`?`Anonymous Team`:`Anonymous Department`,section:a===`company`?`Confidential Shift`:`Anonymous Year`,sourceType:a,sourceLabel:f.name,alias:c(i+6),aliasEmoji:o(T,i+7),mediaUrls:[],reactions:{sip:s(i+8,12,260),fire:s(i+9,8,210),shook:s(i+10,4,130),dead:s(i+11,2,100),cap:s(i+12,0,70)},comments:l(i+13),timeAgo:u(i+14),selfDestruct:i%17==0,createdAt:Date.now()-s(i+15,1,60)*36e5,...e===`page`?{pageId:t.id}:{groupId:t.id}}}function ne(e,t){let n=[];return e.forEach((e,t)=>{for(let r=0;r<P;r++)n.push(v(`page`,e,t,r))}),t.forEach((t,r)=>{for(let i=0;i<P;i++)n.push(v(`group`,t,r+e.length,i))}),n}var y,b,x,S,C,w,T,E,D,O,k,re,A,j,M,N,P,F,I,L,ie,ae,R,oe,z,B,V,H,U=t((()=>{y=`Andhra Pradesh.Arunachal Pradesh.Assam.Bihar.Chhattisgarh.Goa.Gujarat.Haryana.Himachal Pradesh.Jharkhand.Karnataka.Kerala.Madhya Pradesh.Maharashtra.Manipur.Meghalaya.Mizoram.Nagaland.Odisha.Punjab.Rajasthan.Sikkim.Tamil Nadu.Telangana.Tripura.Uttar Pradesh.Uttarakhand.West Bengal.Delhi.Chandigarh.Puducherry`.split(`.`),b=[`CSE`,`ECE`,`ME`,`CE`,`EE`,`IT`,`BBA`,`MBA`,`BSc`,`BCom`,`BA`,`Law`,`Medical`,`Pharmacy`,`Architecture`,`Design`,`Other`],x=[{id:`crush`,emoji:`💘`,name:`Crush & Dating`},{id:`hostel`,emoji:`🏠`,name:`Hostel Life`},{id:`professor`,emoji:`👨‍🏫`,name:`Professors`},{id:`exam`,emoji:`📝`,name:`Exams & Grades`},{id:`placement`,emoji:`💼`,name:`Placements`},{id:`canteen`,emoji:`🍛`,name:`Canteen & Food`},{id:`festival`,emoji:`🎉`,name:`Festivals`},{id:`confession`,emoji:`💌`,name:`Confessions`},{id:`hacks`,emoji:`💡`,name:`Hacks & Tips`},{id:`memes`,emoji:`😂`,name:`Memes`},{id:`rant`,emoji:`😤`,name:`Rants`},{id:`wholesome`,emoji:`🥰`,name:`Wholesome`}],S=[{id:`sip`,emoji:`☕`,label:`Sip`},{id:`fire`,emoji:`🔥`,label:`Fire`},{id:`shook`,emoji:`😱`,label:`Shook`},{id:`dead`,emoji:`💀`,label:`Dead`},{id:`cap`,emoji:`🧢`,label:`Cap`}],C=[`Shadow`,`Midnight`,`Phantom`,`Silent`,`Cosmic`,`Neon`,`Velvet`,`Electric`,`Mystic`,`Crystal`,`Stealth`,`Golden`,`Silver`,`Crimson`,`Azure`,`Frosty`,`Thunder`,`Wild`,`Secret`,`Dark`,`Pixel`,`Turbo`,`Lucky`,`Chill`,`Savage`],w=[`Chai`,`Ghost`,`Panther`,`Ninja`,`Phoenix`,`Tiger`,`Falcon`,`Cobra`,`Raven`,`Wolf`,`Bear`,`Dragon`,`Eagle`,`Owl`,`Viper`,`Hawk`,`Fox`,`Lion`,`Shark`,`Storm`],T=[`👻`,`🐱`,`🦊`,`🐺`,`🦅`,`🐍`,`🦉`,`🔮`,`⚡`,` 🌙`,`🎭`,`🕶️`,`🥷`,`🐉`,`🦁`],E=[`What's the most unbelievable thing that happened in your college this week?`,`Spill the tea about your college canteen's worst dish ever 🍛`,`Confess something your batchmates don't know about you 💌`,`What's the funniest thing a professor has said in class? 👨‍🏫`,`Tell us about the biggest hostel drama you've witnessed 🏠`,`Share your most embarrassing college moment 😳`,`What's the wildest placement interview story you've heard? 💼`,`Describe your college in exactly 3 words ✨`,`What's the one rule every fresher should know at your college?`,`Rate your college love story potential: 1-10 💘`],D=[`https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif`,`https://media.giphy.com/media/26n6Gx9moCgs1pUuk/giphy.gif`,`https://media.giphy.com/media/L0SaMZxxqMgsAJf69v/giphy.gif`,`https://media.giphy.com/media/l0HlvtIPzPdt2usKs/giphy.gif`,`https://media.giphy.com/media/3o7TKyOoGtsprNnvu8/giphy.gif`,`https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif`,`https://media.giphy.com/media/yvBAuESRTsETqNFlEl/giphy.gif`,`https://media.giphy.com/media/3oKIP8kNuTJJL3zT0I/giphy.gif`],O=[{id:`iitb`,name:`IIT Bombay`,city:`Mumbai`,state:`Maharashtra`,icon:`🏛️`,verified:!0},{id:`iitd`,name:`IIT Delhi`,city:`New Delhi`,state:`Delhi`,icon:`🏛️`,verified:!0},{id:`iitm`,name:`IIT Madras`,city:`Chennai`,state:`Tamil Nadu`,icon:`🏛️`,verified:!0},{id:`iitk`,name:`IIT Kanpur`,city:`Kanpur`,state:`Uttar Pradesh`,icon:`🏛️`,verified:!0},{id:`iitkgp`,name:`IIT Kharagpur`,city:`Kharagpur`,state:`West Bengal`,icon:`🏛️`,verified:!0},{id:`iith`,name:`IIT Hyderabad`,city:`Hyderabad`,state:`Telangana`,icon:`🏛️`,verified:!0},{id:`iitr`,name:`IIT Roorkee`,city:`Roorkee`,state:`Uttarakhand`,icon:`🏛️`,verified:!0},{id:`iitg`,name:`IIT Guwahati`,city:`Guwahati`,state:`Assam`,icon:`🏛️`,verified:!0},{id:`nitw`,name:`NIT Warangal`,city:`Warangal`,state:`Telangana`,icon:`🎓`,verified:!0},{id:`nitt`,name:`NIT Trichy`,city:`Tiruchirappalli`,state:`Tamil Nadu`,icon:`🎓`,verified:!0},{id:`nitk`,name:`NIT Karnataka`,city:`Surathkal`,state:`Karnataka`,icon:`🎓`,verified:!0},{id:`bits`,name:`BITS Pilani`,city:`Pilani`,state:`Rajasthan`,icon:`⚡`,verified:!0},{id:`bitsh`,name:`BITS Hyderabad`,city:`Hyderabad`,state:`Telangana`,icon:`⚡`,verified:!0},{id:`bitsg`,name:`BITS Goa`,city:`Goa`,state:`Goa`,icon:`⚡`,verified:!0},{id:`vit`,name:`VIT Vellore`,city:`Vellore`,state:`Tamil Nadu`,icon:`🏫`,verified:!0},{id:`srm`,name:`SRM University`,city:`Chennai`,state:`Tamil Nadu`,icon:`🏫`,verified:!0},{id:`manipal`,name:`Manipal University`,city:`Manipal`,state:`Karnataka`,icon:`🏫`,verified:!0},{id:`amity`,name:`Amity University`,city:`Noida`,state:`Uttar Pradesh`,icon:`🏫`,verified:!0},{id:`du`,name:`Delhi University`,city:`New Delhi`,state:`Delhi`,icon:`📚`,verified:!0},{id:`mu`,name:`Mumbai University`,city:`Mumbai`,state:`Maharashtra`,icon:`📚`,verified:!0},{id:`pu`,name:`Pune University`,city:`Pune`,state:`Maharashtra`,icon:`📚`,verified:!0},{id:`bu`,name:`Bangalore University`,city:`Bangalore`,state:`Karnataka`,icon:`📚`,verified:!0},{id:`jnu`,name:`JNU`,city:`New Delhi`,state:`Delhi`,icon:`📚`,verified:!0},{id:`bhu`,name:`BHU`,city:`Varanasi`,state:`Uttar Pradesh`,icon:`📚`,verified:!0},{id:`anna`,name:`Anna University`,city:`Chennai`,state:`Tamil Nadu`,icon:`📚`,verified:!0},{id:`iiser`,name:`IISER Pune`,city:`Pune`,state:`Maharashtra`,icon:`🔬`,verified:!0},{id:`iiitb`,name:`IIIT Bangalore`,city:`Bangalore`,state:`Karnataka`,icon:`💻`,verified:!0},{id:`iiith`,name:`IIIT Hyderabad`,city:`Hyderabad`,state:`Telangana`,icon:`💻`,verified:!0},{id:`nsut`,name:`NSUT Delhi`,city:`New Delhi`,state:`Delhi`,icon:`🎓`,verified:!0},{id:`dtu`,name:`DTU`,city:`New Delhi`,state:`Delhi`,icon:`🎓`,verified:!0},{id:`jadavpur`,name:`Jadavpur University`,city:`Kolkata`,state:`West Bengal`,icon:`📚`,verified:!0},{id:`lpu`,name:`LPU`,city:`Jalandhar`,state:`Punjab`,icon:`🏫`,verified:!0},{id:`christu`,name:`Christ University`,city:`Bangalore`,state:`Karnataka`,icon:`🏫`,verified:!0},{id:`sj`,name:`St. Joseph's College`,city:`Bangalore`,state:`Karnataka`,icon:`🏫`,verified:!0},{id:`loyola`,name:`Loyola College`,city:`Chennai`,state:`Tamil Nadu`,icon:`🏫`,verified:!0},{id:`stephens`,name:`St. Stephen's College`,city:`New Delhi`,state:`Delhi`,icon:`📚`,verified:!0},{id:`lsr`,name:`Lady Shri Ram College`,city:`New Delhi`,state:`Delhi`,icon:`📚`,verified:!0},{id:`nlu`,name:`NLU Delhi`,city:`New Delhi`,state:`Delhi`,icon:`⚖️`,verified:!0},{id:`aiims`,name:`AIIMS Delhi`,city:`New Delhi`,state:`Delhi`,icon:`🏥`,verified:!0},{id:`thapar`,name:`Thapar University`,city:`Patiala`,state:`Punjab`,icon:`🎓`,verified:!0}],k={campus:[{id:`campus-anon-1`,name:`Anonymous Campus Circle A`,city:`Undisclosed`,state:`Private`,icon:`🎓`,verified:!0},{id:`campus-anon-2`,name:`Anonymous Campus Circle B`,city:`Undisclosed`,state:`Private`,icon:`🎓`,verified:!0},{id:`campus-anon-3`,name:`Anonymous Campus Circle C`,city:`Undisclosed`,state:`Private`,icon:`🎓`,verified:!0}],company:[{id:`company-anon-1`,name:`Workplace Whisper Hub A`,city:`Confidential`,state:`Private`,icon:`🏢`,verified:!0},{id:`company-anon-2`,name:`Workplace Whisper Hub B`,city:`Confidential`,state:`Private`,icon:`🏢`,verified:!0},{id:`company-anon-3`,name:`Workplace Whisper Hub C`,city:`Confidential`,state:`Private`,icon:`🏢`,verified:!0}]},re=[...k.campus,...k.company],O.push(...re),A=50,j=[`Pantry Ledger #P-11`,`Noticeboard Snapshot #N-04`,`Anonymous Memo #A-27`,`Unofficial Desk Note #D-13`,`Breakroom Chat Log #B-21`,`Late-Night Thread #L-08`],M=[`This sounds dramatic but very believable.`,`Peak chaos. Please post part 2.`,`The timing makes this even funnier.`,`Not naming names was the right move.`,`I can confirm this vibe without details.`,`This is exactly why anonymous tea exists.`],N={crush:{title:[`Caught Feelings During a Random Shift`,`Anonymous Crush, Maximum Confusion`,`One Eye Contact, Full Day Destroyed`,`Not a Situationship, but Almost`],setup:[`An anonymous person kept dropping small kind gestures in shared spaces.`,`A subtle inside joke started showing up in common chats every day.`,`Two people kept meeting at the exact same coffee timer without planning it.`,`Someone quietly left encouraging notes before stressful deadlines.`],twist:[`Then an old ex suddenly reappeared in the same circle and reset everything.`,`Then one misunderstood message made things awkward for a full week.`,`Then both sides pretended nothing happened and became extra formal.`,`Then a friend group guessed the story and chaos multiplied.`],ending:[`No names shared. Just saying the tension was very real.`,`Still anonymous, still confused, still smiling randomly.`,`Outcome unknown, tea level high.`,`Zero identity clues, only emotional masala.`]},hostel:{title:[`Midnight Corridor Became a Comedy Show`,`Room Swap Triggered Total Chaos`,`Shared Kitchen Incident Went Viral Offline`,`Weekend Hostel Plot Twist Nobody Expected`],setup:[`A normal night turned loud when someone started a fake talent contest.`,`A harmless room arrangement experiment became a full social event.`,`The shared snack shelf mysteriously emptied within minutes.`,`An anonymous playlist battle started between two floors.`],twist:[`The person who complained ended up becoming the event host.`,`Security arrived, laughed, and asked for one more song.`,`A surprise power cut made everyone continue using phone flashlights.`,`The strictest person there was the one coordinating everything.`],ending:[`No one exposed, but the memory is permanent.`,`No personal details, only shared laughter.`,`Anonymous chaos, wholesome ending.`,`Officially terrible for sleep, excellent for stories.`]},professor:{title:[`Legendary One-Liner in Session`,`Strict Mentor Turned Unexpectedly Funny`,`Classroom Rule Broken, Wisdom Delivered`,`Most Unexpected Academic Plot Twist`],setup:[`A difficult topic was explained with a meme-level analogy.`,`A routine discussion suddenly became a life lesson.`,`A surprise question round started with zero warning.`,`A serious session changed tone after one honest response.`],twist:[`The toughest critic appreciated a wild but correct answer.`,`A fake example accidentally matched a real ongoing issue.`,`The final comment sounded like a motivational reel caption.`,`Everyone expected scolding but received encouragement instead.`],ending:[`No identities shared. Respect increased.`,`Anonymous but unforgettable.`,`Humor plus wisdom equals elite tea.`,`Even the backbench stayed quiet after that.`]},exam:{title:[`Paper Looked Easy Until Page Two`,`Preparation vs Reality: Tragic Edition`,`Exam Hall Produced Instant Philosophy`,`Everyone Left With the Same Thousand-Yard Stare`],setup:[`The first section created false confidence in under two minutes.`,`Half the room started writing before understanding the question style.`,`A familiar topic appeared with a completely unfamiliar angle.`,`Time looked sufficient until the long answers arrived.`],twist:[`One tiny instruction line changed everything at the end.`,`The optional question was harder than the mandatory ones.`,`People discovered an extra page in the final ten minutes.`,`The easiest-looking question had the deepest trap.`],ending:[`No names, only survival stories.`,`Collective panic, collective healing.`,`A horrible experience but great future joke material.`,`Result unknown, tea confirmed.`]},placement:{title:[`Interview Day Was Pure Plot Twists`,`Group Discussion Became Stand-Up Comedy`,`Recruitment Drive: Stress and Snacks`,`Offer Rumors Spread Faster Than Wi-Fi`],setup:[`Candidates practiced serious answers while the waiting area stayed chaotic.`,`A scheduling delay made everyone overthink every possible question.`,`The pre-round briefing sounded simple but hid tricky details.`,`People were calm outside and panicking silently inside.`],twist:[`An unexpected puzzle question changed the mood instantly.`,`The easiest round became the biggest elimination filter.`,`A technical glitch forced everyone to restart from scratch.`,`A calm candidate gave the funniest accidental answer and still recovered.`],ending:[`No names, no companies revealed, only fake-coded references.`,`Anonymous account of a very long day.`,`Terrible stress, decent lessons.`,`Future batches: stay hydrated and breathe.`]},canteen:{title:[`Mystery Menu Item Defied Logic`,`Lunch Queue Drama of the Week`,`Snack Counter Delivered Unexpected Comedy`,`Tea Break Became Social Experiment`],setup:[`A newly named dish appeared with no clear description.`,`Two queues formed for one counter and nobody knew why.`,`A small discount rumor changed everyone’s lunch plan.`,`People gathered for tea and ended up debating food rankings.`],twist:[`The plain option sold out first, surprising everyone.`,`A person doing a taste test became the unofficial reviewer.`,`The spicy warning turned out to be accurate for once.`,`The longest queue was actually for dessert, not the main meal.`],ending:[`No personal details. Only foodie tea.`,`Anonymous and mildly chaotic.`,`Fun incident, zero casualties.`,`Review pending, memes approved.`]},festival:{title:[`Event Night Went Off Script`,`Backstage Chaos, Frontstage Magic`,`Festival Day Produced Elite Memories`,`One Performance Changed the Vibe`],setup:[`Decor setup started late but energy stayed high.`,`Volunteers were running between tasks at full speed.`,`The crowd arrived early and expectations were huge.`,`A simple opening became unexpectedly emotional.`],twist:[`The backup plan ended up outperforming the original lineup.`,`A mic failure became a crowd sing-along moment.`,`One joke from stage became the event catchphrase.`,`A delayed segment turned into the most loved part.`],ending:[`Anonymous report, maximum nostalgia.`,`No names leaked, only vibes.`,`Messy planning, excellent memories.`,`Masala level: premium.`]},confession:{title:[`Anonymous Confession Time`,`Kept This Secret Too Long`,`I Need to Admit Something`,`Confession with Zero Name Drops`],setup:[`I acted unbothered in public while overthinking everything in private.`,`I judged a situation too quickly and realized it much later.`,`I gave advice I could not follow myself.`,`I pretended to understand a process and learned it the hard way.`],twist:[`The truth came out during a random casual chat.`,`An old ex-related memory suddenly made everything make sense.`,`The person I avoided turned out to be kind and patient.`,`The worst-case scenario in my head never actually happened.`],ending:[`Keeping this anonymous and detail-free for everyone’s privacy.`,`No identifiers, just honesty.`,`A terrible overthinking phase, now better.`,`Posting this as fictionalized tea for release.`]},hacks:{title:[`Low-Effort Hack That Saved Time`,`Simple Trick, Huge Relief`,`Productivity Hack from Shared Chaos`,`Tiny Workflow Change, Big Win`],setup:[`People were repeating the same mistake in weekly tasks.`,`A boring routine kept wasting time for everyone.`,`Too many updates were getting lost in long chat threads.`,`Common confusion kept showing up during deadline crunches.`],twist:[`One short template solved most back-and-forth instantly.`,`A shared checklist reduced last-minute panic.`,`A simple naming pattern made files easy to track.`,`A 10-minute prep habit prevented hours of cleanup.`],ending:[`Anonymous tip, fake references included.`,`No personal details, practical value only.`,`Works in both campus and workplace setups.`,`Use, adapt, improve.`]},memes:{title:[`Today’s Situation Was a Meme Template`,`Live Reaction: Entire Group at Once`,`This Incident Deserves a Sticker Pack`,`Peak Comedy, Zero Context Needed`],setup:[`A routine update was phrased in the most dramatic way possible.`,`Someone sent a serious message and attached the wrong file.`,`A quiet room burst into laughter after one line.`,`A tiny typo changed the meaning completely.`],twist:[`The correction made it even funnier than the original.`,`Everyone replied with memes instead of text for 20 minutes.`,`The incident became the day’s running joke.`,`Even the strictest person reacted with a laugh emoji.`],ending:[`Anonymous comedy archive entry.`,`No names harmed in this meme.`,`Pure fun, no personal details.`,`This one will age well.`]},rant:{title:[`Need to Vent About This Workflow`,`Small Issue, Big Frustration`,`Rant: Why Is This Still a Thing?`,`Please Fix This System Already`],setup:[`A basic process keeps breaking at the worst possible time.`,`People keep getting conflicting instructions from different channels.`,`An avoidable delay repeats every single week.`,`A simple approval step takes way longer than necessary.`],twist:[`Everyone agrees it is broken, but nobody owns the fix.`,`The workaround has become more complicated than the task itself.`,`A tiny policy detail creates huge confusion.`,`The so-called quick fix introduced a second problem.`],ending:[`Anonymous rant, zero identity clues.`,`Not targeting anyone, just the process.`,`Terrible experience, hoping for better.`,`Thanks for reading this masala vent.`]},wholesome:{title:[`Unexpected Kindness in a Busy Week`,`Small Gesture, Huge Impact`,`Humanity Restored Today`,`Wholesome Moment Worth Sharing`],setup:[`Someone quietly helped without asking for credit.`,`A group stayed late to help another person finish urgent work.`,`A stressful day changed because one person checked in kindly.`,`People shared resources with zero competition energy.`],twist:[`The person who received help paid it forward immediately.`,`A simple thank-you note started a chain of kindness.`,`The quietest person became the strongest support for others.`,`The moment reminded everyone to be softer with each other.`],ending:[`Anonymous, private, and heartwarming.`,`No details exposed, only good energy.`,`This is the kind of tea we need more of.`,`Wholesome masala unlocked.`]}},P=20,F=20,I=[{id:`short-form-content`,label:`Short-form video edits`,focus:`fast visual storytelling on reels, clips, and shorts`},{id:`creator-authenticity`,label:`Creator authenticity checks`,focus:`transparent takes and no-filter opinions from creators`},{id:`ai-tool-hacks`,label:`AI tool hacks`,focus:`using AI assistants for study, work, and daily productivity`},{id:`digital-detox`,label:`Digital detox windows`,focus:`intentional breaks from doom-scrolling and notification fatigue`},{id:`micro-communities`,label:`Micro-community circles`,focus:`tight private chat groups and niche online communities`},{id:`meme-remix`,label:`Meme remix culture`,focus:`rapid meme remixes, reaction formats, and running inside jokes`},{id:`thrift-upcycle`,label:`Thrift and upcycle style`,focus:`resale fashion, upcycling, and low-waste outfit trends`},{id:`sustainability-receipts`,label:`Sustainability receipts`,focus:`calling out greenwashing and sharing practical eco habits`},{id:`side-hustles`,label:`Side hustle diaries`,focus:`small creator-led income experiments and freelance gigs`},{id:`situationship-stories`,label:`Situationship storytelling`,focus:`relationship confusion stories told through anonymous tea posts`},{id:`mental-health-checkins`,label:`Mental health check-ins`,focus:`open conversations around stress, burnout, and soft boundaries`},{id:`social-commerce`,label:`Social commerce drops`,focus:`shopping through creator recommendations and short-form demos`}],L=[{id:`page-ai-masala-lab`,name:`AI Masala Lab`,icon:`🤖`,tech:!0,topicId:`ai-tool-hacks`,desc:`Anonymous tea on prompts, bots, and workflow hacks.`},{id:`page-code-chaos-board`,name:`Code Chaos Board`,icon:`💻`,tech:!0,topicId:`micro-communities`,desc:`Debug stories, launch panic, and tech team gossips.`},{id:`page-creator-tea-radar`,name:`Creator Tea Radar`,icon:`🎬`,tech:!1,topicId:`creator-authenticity`,desc:`Trend drama, creator receipts, and audience reactions.`},{id:`page-meme-economics`,name:`Meme Economics`,icon:`😂`,tech:!1,topicId:`meme-remix`,desc:`Where every chaotic update becomes meme material.`},{id:`page-side-hustle-signals`,name:`Side Hustle Signals`,icon:`💸`,tech:!1,topicId:`side-hustles`,desc:`Freelance wins, payment fails, and hustle lessons.`},{id:`page-thrift-flip-diaries`,name:`Thrift Flip Diaries`,icon:`♻️`,tech:!1,topicId:`thrift-upcycle`,desc:`Resale finds, upcycle hacks, and fit-check tea.`},{id:`page-situationship-central`,name:`Situationship Central`,icon:`💘`,tech:!1,topicId:`situationship-stories`,desc:`Anonymous relationship chaos and confession drops.`},{id:`page-soft-life-reset`,name:`Soft Life Reset`,icon:`🌿`,tech:!1,topicId:`mental-health-checkins`,desc:`Burnout recovery, healthy boundaries, and calm routines.`},{id:`page-digital-detox-club`,name:`Digital Detox Club`,icon:`📵`,tech:!1,topicId:`digital-detox`,desc:`Offline experiments and screen-time reality checks.`},{id:`page-short-loop-trends`,name:`Short Loop Trends`,icon:`📱`,tech:!1,topicId:`short-form-content`,desc:`Viral formats, sound loops, and trend cycle tea.`}],ie=[{id:`group-dev-night-owls`,name:`Dev Night Owls`,icon:`🛠️`,tech:!0,topicId:`ai-tool-hacks`,type:`public`,desc:`Late-night debugging confessions and release-night tea.`},{id:`group-ai-toolbox-lounge`,name:`AI Toolbox Lounge`,icon:`🧠`,tech:!0,topicId:`ai-tool-hacks`,type:`private`,desc:`Prompt tricks, automation experiments, and AI fails.`},{id:`group-reels-reaction-room`,name:`Reels Reaction Room`,icon:`🎞️`,tech:!1,topicId:`short-form-content`,type:`public`,desc:`Realtime reactions to short-form trends and edits.`},{id:`group-sidequest-syndicate`,name:`Sidequest Syndicate`,icon:`🎯`,tech:!1,topicId:`side-hustles`,type:`private`,desc:`Anonymous side hustle wins, flops, and ideas.`},{id:`group-meme-forensics`,name:`Meme Forensics`,icon:`🕵️`,tech:!1,topicId:`meme-remix`,type:`public`,desc:`Who started the meme and why it exploded.`},{id:`group-thrift-upcycle-squad`,name:`Thrift Upcycle Squad`,icon:`🧵`,tech:!1,topicId:`thrift-upcycle`,type:`public`,desc:`Upcycle hacks and chaos from style experiments.`},{id:`group-detox-checkin-room`,name:`Detox Check-In Room`,icon:`🧘`,tech:!1,topicId:`digital-detox`,type:`private`,desc:`Digital reset logs and no-phone challenge updates.`},{id:`group-green-receipts`,name:`Green Receipts`,icon:`🌍`,tech:!1,topicId:`sustainability-receipts`,type:`public`,desc:`Sustainability claims, fact checks, and practical eco tips.`},{id:`group-soft-boundary-circle`,name:`Soft Boundary Circle`,icon:`💚`,tech:!1,topicId:`mental-health-checkins`,type:`private`,desc:`Stress vents, burnout stories, and supportive tea.`},{id:`group-secret-chaos-cabinet`,name:`Secret Chaos Cabinet`,icon:`🔒`,tech:!1,topicId:`micro-communities`,type:`secret`,desc:`Invite-only anonymous chaos archive.`}],ae=[{id:`channel-tech-spillwire`,name:`Tech Spillwire`,icon:`📡`,tech:!0,topicId:`ai-tool-hacks`,desc:`Broadcast alerts on tech drama and product chaos.`},{id:`channel-code-red-alerts`,name:`Code Red Alerts`,icon:`🚨`,tech:!0,topicId:`micro-communities`,desc:`Shipping incidents, bug stories, and deadline tea.`},{id:`channel-creator-algorithm-watch`,name:`Creator Algorithm Watch`,icon:`📊`,tech:!1,topicId:`creator-authenticity`,desc:`Creator trend shifts and audience sentiment snapshots.`},{id:`channel-short-loop-bulletin`,name:`Short Loop Bulletin`,icon:`🌀`,tech:!1,topicId:`short-form-content`,desc:`Daily pulse on short-form viral content waves.`},{id:`channel-meme-news-desk`,name:`Meme News Desk`,icon:`🗞️`,tech:!1,topicId:`meme-remix`,desc:`Breaking meme formats and reaction trend updates.`},{id:`channel-side-hustle-feed`,name:`Side Hustle Feed`,icon:`💼`,tech:!1,topicId:`side-hustles`,desc:`Freelance tea, hustle playbooks, and quick lessons.`},{id:`channel-thrift-radar`,name:`Thrift Radar`,icon:`🛍️`,tech:!1,topicId:`thrift-upcycle`,desc:`Resale spikes, style flips, and closet hacks.`},{id:`channel-detox-pulse`,name:`Detox Pulse`,icon:`🌙`,tech:!1,topicId:`digital-detox`,desc:`Screen-time reset motivation and offline challenge notes.`},{id:`channel-soft-checkins`,name:`Soft Check-Ins`,icon:`🫶`,tech:!1,topicId:`mental-health-checkins`,desc:`Mental wellness prompts and calm routine tea.`},{id:`channel-social-commerce-signal`,name:`Social Commerce Signal`,icon:`🛒`,tech:!1,topicId:`social-commerce`,desc:`Creator-led shopping trends and trust-signal watch.`}],R=[`A harmless incident escalated into full group-chat speculation within minutes`,`An old ex mention triggered a chain of jokes and awkward silence`,`A terrible misunderstanding became a funny lesson after context dropped`,`A workplace and campus crossover story turned into peak masala`,`A tiny typo became the most discussed update of the day`,`An anonymous rant unexpectedly helped others feel less alone`],oe=[`Trend Pulse`,`Hot Topic Alert`,`Masala Watch`,`Community Signal`,`Daily Spill Brief`,`Viral Topic Check`],z=f(),B=m(),V=g(),H=te(),z.push(...ne(B,V))})),W,se=t((()=>{U(),W={uid(){return`s`+Date.now().toString(36)+Math.random().toString(36).slice(2,7)},randomAlias(){let e=C[Math.floor(Math.random()*C.length)],t=w[Math.floor(Math.random()*w.length)],n=T[Math.floor(Math.random()*T.length)];return{name:`${e} ${t}`,emoji:n}},teaTemperature(e){let t=this.totalReactions(e);return t>2e3?{label:`☢️ Nuclear`,class:`temp-nuclear`,score:t}:t>1e3?{label:`🔥 On Fire`,class:`temp-fire`,score:t}:t>500?{label:`🌶️ Hot`,class:`temp-hot`,score:t}:t>100?{label:`☕ Warm`,class:`temp-warm`,score:t}:{label:`🧊 Fresh`,class:`temp-cold`,score:t}},totalReactions(e){return e?Object.values(e).reduce((e,t)=>e+t,0):0},escapeHtml(e){if(!e)return``;let t=document.createElement(`div`);return t.textContent=e,t.innerHTML},textToParagraphs(e){return e?e.split(/\n\n+/).map(e=>`<p>${this.escapeHtml(e.trim()).replace(/\n/g,`<br>`)}</p>`).join(``):``},formatNumber(e){return typeof e!=`number`&&(e=parseInt(e)||0),e>=1e6?(e/1e6).toFixed(1)+`M`:e>=1e3?(e/1e3).toFixed(1)+`K`:e.toString()},formatDate(e){if(!e)return``;try{let t=e instanceof Date?e:new Date(e);if(isNaN(t.getTime()))return``;let n=Date.now()-t.getTime(),r=Math.floor(n/6e4);if(r<1)return`Just now`;if(r<60)return`${r}m ago`;let i=Math.floor(r/60);if(i<24)return`${i}h ago`;let a=Math.floor(i/24);return a<7?`${a}d ago`:t.toLocaleDateString(`en-IN`,{day:`numeric`,month:`short`})}catch{return``}},sanitizeUrl(e){if(!e||typeof e!=`string`)return``;let t=e.trim();return/^https?:\/\//i.test(t)||/^blob:/i.test(t)?t:``},getCollege(e){return e&&Storage.getColleges().find(t=>t.id===e)||null},getCategory(e){return e&&x.find(t=>t.id===e)||null},dailyChallenge(){return E[Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5)%E.length]},sortSpills(e,t){let n=Date.now(),r=e.filter(e=>e.selfDestruct?n-(e.createdAt||n)<864e5:!0);switch(t){case`hot`:return r.sort((e,t)=>this.totalReactions(t.reactions)-this.totalReactions(e.reactions));case`new`:return r.sort((e,t)=>(t.createdAt||0)-(e.createdAt||0));case`top`:return r.sort((e,t)=>{let n=(e.reactions?.sip||0)+(e.reactions?.fire||0);return(t.reactions?.sip||0)+(t.reactions?.fire||0)-n});default:return r.sort((e,t)=>this.totalReactions(t.reactions)-this.totalReactions(e.reactions))}},filterByCategory(e,t){return!t||t===`all`?e:e.filter(e=>e.category===t)},filterByCollege(e,t){return t?e.filter(e=>e.collegeId===t):e},toast(e,t=`info`){let n=document.getElementById(`toast-container`);if(!n)return;let r=`${t}:${String(e).trim()}`,i=Array.from(n.children).find(e=>e.dataset.toastKey===r);i||(i=document.createElement(`div`),i.className=`toast ${t}`,i.dataset.toastKey=r,n.appendChild(i)),i.textContent=e,i.classList.remove(`is-hiding`),i.style.opacity=`1`,i.style.transform=`translateY(0)`,i._dismissTimer&&clearTimeout(i._dismissTimer),i._dismissTimer=setTimeout(()=>{i.classList.add(`is-hiding`),setTimeout(()=>{i&&i.parentElement&&i.remove()},260)},2400)},showToast(e,t=`info`){this.toast(e,t)},categoryCount(e,t){return e.filter(e=>e.category===t).length},collegeSpillCount(e,t){return e.filter(e=>e.collegeId===t).length},debounce(e,t){let n;return function(...r){clearTimeout(n),n=setTimeout(()=>e.apply(this,r),t)}},parseText(e){return e?(e=e.replace(/(@[a-zA-Z0-9_]+)/g,`<span class="mention" style="color:var(--sky); cursor:pointer; font-weight:600;" onclick="App.navigate('explore', '$1'); event.stopPropagation();">$1</span>`),e=e.replace(/(#[a-zA-Z0-9_]+)/g,`<span class="hashtag" style="color:var(--primary); cursor:pointer; font-weight:600;" onclick="App.navigate('explore', '$1'); event.stopPropagation();">$1</span>`),e):``}}})),G,ce=t((()=>{G={SUPABASE_URL:``,SUPABASE_KEY:``,ALLOW_INSECURE_DB_FALLBACK:!1,client:null,session:null,isLive:!1,_readRuntimeConfig(){let e=typeof window.TEA_SPILL_CONFIG==`object`&&window.TEA_SPILL_CONFIG?window.TEA_SPILL_CONFIG:{};return{supabaseUrl:e.SUPABASE_URL||``,supabaseKey:e.SUPABASE_KEY||``,allowInsecureFallback:!!e.ALLOW_INSECURE_DB_FALLBACK}},init(){let e=this._readRuntimeConfig();this.SUPABASE_URL=e.supabaseUrl,this.SUPABASE_KEY=e.supabaseKey,this.ALLOW_INSECURE_DB_FALLBACK=e.allowInsecureFallback;try{if(typeof supabase>`u`){console.warn(`[API] Supabase SDK not loaded. Running in Local Mode.`);return}this.SUPABASE_URL&&this.SUPABASE_KEY?(this.client=supabase.createClient(this.SUPABASE_URL,this.SUPABASE_KEY),this.isLive=!0,console.log(`[API] Connected to Supabase Cloud Database.`)):console.warn(`[API] Runtime config missing. Running in Local Mode.`)}catch(e){console.warn(`[API] Failed to initialize Supabase SDK.`,e)}},setSession(e){this.session=e||null},async showLoginScreen(){if(!this.isLive)return console.error(`[API] Cannot sign in without Supabase connection.`),!1;let e=document.getElementById(`login-screen`);if(!e)return!1;document.getElementById(`sidebar`).style.display=`none`,document.getElementById(`main-content`).style.display=`none`,document.getElementById(`bottom-nav`).style.display=`none`,e.classList.remove(`hidden`),e.classList.add(`visible`),e.innerHTML=`
      <div class="onboarding-card" style="text-align:center; padding: 40px 30px;">
        <div style="font-size:3rem;margin-bottom:12px">☕</div>
        <h1 style="font-size:1.4rem;font-weight:900;margin-bottom:10px;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Join the Tea Spill</h1>
        <p style="color:var(--text-tertiary);font-size:0.9rem;margin-bottom:20px;">Use your student email to sign in or register.</p>
        
        <form id="email-auth-form" style="display:flex; flex-direction:column; gap:12px; text-align:left;">
          <input type="email" id="auth-email" placeholder="Student Email" required style="padding:10px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:white;" />
          <input type="password" id="auth-password" placeholder="Password" required style="padding:10px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:white;" />
          
          <button type="submit" id="auth-submit-btn" class="btn btn-primary btn-glow" style="padding: 12px 18px; border-radius: 20px; font-weight: 700; margin-top:8px;">
            Sign In / Register
          </button>
        </form>
        <p id="auth-error-msg" style="color:var(--rose); font-size:0.8rem; margin-top:12px; display:none;"></p>
      </div>
    `;let t=document.getElementById(`email-auth-form`),n=document.getElementById(`auth-submit-btn`),r=document.getElementById(`auth-error-msg`);return t.addEventListener(`submit`,async e=>{e.preventDefault();let t=document.getElementById(`auth-email`).value,i=document.getElementById(`auth-password`).value;if(!(!t||!i)){n.disabled=!0,n.innerHTML=`Connecting... ☕`,r.style.display=`none`;try{let{data:e,error:a}=await this.client.auth.signInWithPassword({email:t,password:i});if(a)if(a.message.includes(`Invalid login credentials`)){let e=window.location.origin+`/app.html`,{data:a,error:o}=await this.client.auth.signUp({email:t,password:i,options:{emailRedirectTo:e}});if(o)throw o;a.session?window.location.reload():(r.innerText=`Registration successful! Check your email to confirm.`,r.style.display=`block`,n.disabled=!1,n.innerHTML=`Sign In / Register`);return}else throw a;else window.location.reload()}catch(e){console.error(`[API Auth] Fail:`,e),r.innerText=e.message||`Authentication failed.`,r.style.display=`block`,n.disabled=!1,n.innerHTML=`Sign In / Register`}}}),!0},async signOut(){if(this.setSession(null),this.isLive&&this.client)try{await this.client.auth.signOut({scope:`global`})}catch(e){console.warn(`[API] Signout RPC error (ignored):`,e)}if(typeof localStorage<`u`){let e=[];for(let t=0;t<localStorage.length;t++){let n=localStorage.key(t);n&&(n.startsWith(`sb-`)||n.startsWith(`teaspill_`)||n.startsWith(`ts_`))&&e.push(n)}e.forEach(e=>localStorage.removeItem(e))}typeof sessionStorage<`u`&&sessionStorage.clear();try{let e=window.Capacitor;e&&e.isNativePlatform&&e.isNativePlatform()&&e.Plugins&&e.Plugins.CapacitorCookies&&await e.Plugins.CapacitorCookies.clearAllCookies()}catch(e){console.warn(`[API] Cookie clear skipped:`,e)}window.location.replace(window.location.pathname||`app.html`)},async getUserSession(){if(!this.isLive)return console.warn(`[API] App is running without cloud connection.`),null;let{data:{session:e},error:t}=await this.client.auth.getSession();return t||!e?(this.setSession(null),null):(this.setSession(e),e)},async getCurrentUserId(){if(!this.isLive)return null;if(this.session&&this.session.user&&this.session.user.id)return this.session.user.id;let{data:e,error:t}=await this.client.auth.getUser();return t||!e||!e.user?null:(this.session||={},this.session.user=e.user,e.user.id)},async registerPushToken(e){if(!this.isLive||!this.client)return;let t=await this.getCurrentUserId();if(t)try{await this.client.from(`user_push_tokens`).upsert({user_id:t,token:e},{onConflict:`user_id`}),console.log(`[API] Push token registered`)}catch(e){console.error(`[API] Failed to register push token:`,e)}},subscribeToLiveNotifications(e,t){!this.isLive||!this.client||this.client.channel(`custom-notifications-channel`).on(`postgres_changes`,{event:`INSERT`,schema:`public`,table:`notifications`,filter:`user_id=eq.${e}`},e=>{t(e.new)}).subscribe()},subscribeToChatChannel(e,t,n){return!this.isLive||!this.client?null:this.client.channel(`messages-${e}`,{config:{broadcast:{ack:!1}}}).on(`postgres_changes`,{event:`INSERT`,schema:`public`,table:`messages`,filter:`chat_id=eq.${e}`},e=>{t&&t(e.new)}).on(`broadcast`,{event:`typing`},e=>{n&&n(e.payload)}).subscribe()},async broadcastTyping(e,t){!this.isLive||!e||await e.send({type:`broadcast`,event:`typing`,payload:{userId:t}})},subscribeToFriendships(e){return!this.isLive||!this.client?null:this.client.channel(`friendships-updates`).on(`postgres_changes`,{event:`*`,schema:`public`,table:`friendships`},t=>{this.getCurrentUserId().then(n=>{let r=t.new||t.old;r&&(r.requester_id===n||r.addressee_id===n)&&e(t)})}).subscribe()},_normalizeUsername(e){return String(e||``).trim().replace(/\s+/g,`_`).replace(/[^a-zA-Z0-9_]/g,``).slice(0,32)},_buildDefaultUsername(){let e=``;if(this.session&&this.session.user&&this.session.user.user_metadata&&this.session.user.user_metadata.tea_profile&&(e=this.session.user.user_metadata.tea_profile.alias||``),!e&&typeof Storage<`u`&&Storage.getUser){let t=Storage.getUser();e=t&&t.alias?t.alias:``}return!e&&this.session&&this.session.user&&this.session.user.email&&(e=`user_${String(this.session.user.email).split(`@`)[0]||``}`),this._normalizeUsername(e)||`user_${Math.random().toString(36).slice(2,11)}`},async getOrCreateUserProfile(e){if(!this.isLive||!this.client)return null;let t=e||await this.getCurrentUserId();if(!t)return null;let n=`id, auth_id, username, real_name, college_name, department, section, dob, id_url, tea_points, verification_status, is_admin, created_at, preferences`,{data:r,error:i}=await this.client.from(`users`).select(n).eq(`auth_id`,t).maybeSingle();if(i)return console.error(`[API Auth] getOrCreateUserProfile fetch error:`,i),null;if(r)return r;let a=this._buildDefaultUsername(),{data:o,error:s}=await this.client.from(`users`).insert([{auth_id:t,username:a,tea_points:0,verification_status:`unverified`}]).select(n).maybeSingle();if(s){if(s.code===`23505`){let{data:e,error:r}=await this.client.from(`users`).select(n).eq(`auth_id`,t).maybeSingle();return r?(console.error(`[API Auth] getOrCreateUserProfile retry fetch error:`,r),null):e||null}return console.error(`[API Auth] getOrCreateUserProfile create error:`,s),null}return o||null},async getMyProfile(e){return!this.isLive||!this.client?null:this.getOrCreateUserProfile(e)},async syncUserPreferences(e){if(!this.isLive||!this.client)return!1;let t=await this.getCurrentUserId();if(!t)return!1;let{error:n}=await this.client.from(`users`).update({preferences:e}).eq(`auth_id`,t);return n?(console.error(`[API] Failed to sync user preferences:`,n),!1):!0},async getChats(){if(!this.isLive||!this.client)return[];let e=await this.getCurrentUserId();if(!e)return[];let{data:t,error:n}=await this.client.from(`chats`).select(`id, participant_1, participant_2, updated_at`).or(`participant_1.eq.${e},participant_2.eq.${e}`).order(`updated_at`,{ascending:!1});return n?(console.error(`[API] Failed to fetch chats:`,n),[]):t||[]},async getOrCreateChat(e){if(!this.isLive||!this.client)return null;let t=await this.getCurrentUserId();if(!t||!e)return null;let{data:n,error:r}=await this.client.from(`chats`).select(`id`).or(`and(participant_1.eq.${t},participant_2.eq.${e}),and(participant_1.eq.${e},participant_2.eq.${t})`).maybeSingle();if(n)return n;let{data:i,error:a}=await this.client.from(`chats`).insert([{participant_1:t,participant_2:e}]).select(`id`).maybeSingle();return a?(console.error(`[API] Failed to create chat:`,a),null):i},async getMessages(e){if(!this.isLive||!this.client)return[];let{data:t,error:n}=await this.client.from(`messages`).select(`id, chat_id, sender_id, text, read, created_at`).eq(`chat_id`,e).order(`created_at`,{ascending:!0});return n?(console.error(`[API] Failed to fetch messages:`,n),[]):t||[]},async sendMessage(e,t){if(!this.isLive||!this.client)return null;let n=await this.getCurrentUserId();if(!n)return null;let{data:r,error:i}=await this.client.from(`messages`).insert([{chat_id:e,sender_id:n,text:t}]).select(`*`).maybeSingle();return i?(console.error(`[API] Failed to send message:`,i),null):(this.client.from(`chats`).update({updated_at:new Date().toISOString()}).eq(`id`,e).then(),r)},async markMessagesAsRead(e,t){!this.isLive||!this.client||await this.getCurrentUserId()&&await this.client.from(`messages`).update({read:!0}).eq(`chat_id`,e).eq(`sender_id`,t).eq(`read`,!1)},async getFriendships(){if(!this.isLive||!this.client)return[];let e=await this.getCurrentUserId();if(!e)return[];let{data:t,error:n}=await this.client.from(`friendships`).select(`id, requester_id, addressee_id, status, created_at`).or(`requester_id.eq.${e},addressee_id.eq.${e}`);return n?(console.error(`[API] Failed to fetch friendships:`,n),[]):t||[]},async sendFriendRequest(e){if(!this.isLive||!this.client)return!1;let t=await this.getCurrentUserId();if(!t||t===e)return!1;let{error:n}=await this.client.from(`friendships`).insert([{requester_id:t,addressee_id:e,status:`pending`}]);return n?(console.error(`[API] Failed to send friend request:`,n),!1):!0},async updateFriendshipStatus(e,t){if(!this.isLive||!this.client)return!1;let n=await this.getCurrentUserId();if(!n)return!1;let{error:r}=await this.client.from(`friendships`).update({status:t}).or(`and(requester_id.eq.${n},addressee_id.eq.${e}),and(requester_id.eq.${e},addressee_id.eq.${n})`);return r?(console.error(`[API] Failed to update friendship status:`,r),!1):!0},async _requireAdmin(){let e=await this.getCurrentUserId();return e?!!(await this.checkVerificationStatus(e)).isAdmin:!1},async _callAdminRpc(e,t,n){try{let{data:r,error:i}=await this.client.rpc(e,t);return i?(console.error(`[API] RPC ${e} failed:`,i),this.ALLOW_INSECURE_DB_FALLBACK&&typeof n==`function`?{ok:!!await n(),data:null,fallback:!0}:{ok:!1,error:i}):{ok:!0,data:r}}catch(t){return console.error(`[API] RPC ${e} exception:`,t),{ok:!1,error:t}}},async checkVerificationStatus(e){if(!this.isLive)return{status:localStorage.getItem(`teaspill_verification`)||`unverified`,isAdmin:!1};let t=e||await this.getCurrentUserId();if(!t)return{status:`unverified`,isAdmin:!1};let{data:n,error:r}=await this.client.from(`users`).select(`verification_status, is_admin`).eq(`auth_id`,t).maybeSingle();if(r)return console.error(`[API Auth] checkVerificationStatus Error:`,r),{status:`unverified`,isAdmin:!1};if(!n){let e=await this.getOrCreateUserProfile(t);return e?{status:e.verification_status||`unverified`,isAdmin:!!e.is_admin}:{status:`unverified`,isAdmin:!1}}return{status:n.verification_status||`unverified`,isAdmin:!!n.is_admin}},async getAdminUsers(e=`all`){if(!this.isLive||!this.client||!await this._requireAdmin())return[];try{let t=e&&e!==`all`?{p_status:e}:{},{data:n,error:r}=await this.client.rpc(`get_admin_users`,t);if(r)throw r;return n||[]}catch(t){if(console.error(`[API] getAdminUsers error:`,t),!this.ALLOW_INSECURE_DB_FALLBACK)return[];let n=this.client.from(`users`).select(`*`).order(`created_at`,{ascending:!1});e&&e!==`all`&&(n=n.eq(`verification_status`,e));let{data:r,error:i}=await n;return i?(console.error(`[API] getAdminUsers fallback failed:`,i),[]):r||[]}},async searchUsers(e){if(!this.isLive||!this.client||!e)return[];let t=String(e).replace(/[%_\\]/g,e=>`\\`+e),{data:n,error:r}=await this.client.from(`users`).select(`id, auth_id, username, college_name, id_url`).ilike(`username`,`%${t}%`).limit(10);return r?(console.warn(`[API] searchUsers error:`,r),[]):(n||[]).map(e=>({id:e.auth_id||e.id,alias:e.username||`Unknown`,collegeName:e.college_name||``,aliasEmoji:`👤`}))},async setUserVerificationStatus(e,t){return!this.isLive||!e||![`verified`,`rejected`,`pending`,`banned`].includes(t)||!await this._requireAdmin()?!1:(await this._callAdminRpc(`admin_set_user_status`,{p_target_auth_id:e,p_status:t},async()=>{let{error:n}=await this.client.from(`users`).update({verification_status:t}).eq(`auth_id`,e);return!n})).ok},async submitVerificationDetails(e,t,n,r,i,a,o){if(!this.isLive)return localStorage.setItem(`teaspill_verification`,`pending`),!0;let{data:s,error:c}=await this.client.from(`users`).select(`id, verification_status`).eq(`auth_id`,e).maybeSingle();if(c)return console.error(`[API Auth] Failed to check existing profile:`,c),alert(`Could not load your profile. Please try again.`),!1;let l=this._buildDefaultUsername(),u;if(s){if(s.verification_status!==`unverified`)return alert(`Warning: An identity is already registered for this account.`),!1;u=await this.client.from(`users`).update({username:l,dob:t,id_url:n,real_name:r,college_name:i,department:a,section:o,verification_status:`pending`}).eq(`auth_id`,e)}else u=await this.client.from(`users`).insert([{auth_id:e,username:l,tea_points:0,dob:t,id_url:n,real_name:r,college_name:i,department:a,section:o,verification_status:`pending`}]);return u.error?u.error.code===`23505`?(console.warn(`[API Auth] Profile already exists, ignoring duplicate insert.`),!0):(console.error(`[API Auth] Failed to submit verification:`,u.error),alert(`Database Update Error: `+u.error.message),!1):!0},async uploadCollegeId(e){if(!e)return null;if(!this.isLive)return`verification_ids/local-dev-id.png`;if(!e.type||!e.type.startsWith(`image/`))return alert(`Please upload an image file only.`),null;if(e.size>10*1024*1024)return alert(`File too large. Maximum allowed size is 10MB.`),null;let t=(e.name.split(`.`).pop()||`jpg`).toLowerCase().replace(/[^a-z0-9]/g,``).slice(0,6)||`jpg`,n=`verification_ids/${`${Date.now()}-${Math.random().toString(36).slice(2,10)}.${t}`}`,{error:r}=await this.client.storage.from(`verification_ids`).upload(n,e,{upsert:!1});return r?(console.error(`[API Auth] Upload failed:`,r),null):n},async uploadSpillImage(e){if(!e||!this.isLive||!this.client)return null;if(!e.type||!e.type.startsWith(`image/`))return console.warn(`[API Spill] Non-image file rejected.`),null;if(e.size>5*1024*1024)return console.warn(`[API Spill] File too large.`),null;let t=await this.getCurrentUserId();if(!t)return null;let n=(e.name.split(`.`).pop()||`jpg`).toLowerCase().replace(/[^a-z0-9]/g,``).slice(0,6)||`jpg`,r=`${t}/${Date.now()}-${Math.random().toString(36).slice(2,10)}.${n}`,{error:i}=await this.client.storage.from(`spill_media`).upload(r,e,{upsert:!1,contentType:e.type||`image/jpeg`});if(i)return console.error(`[API Spill] Upload failed:`,i),null;let{data:a}=this.client.storage.from(`spill_media`).getPublicUrl(r);return a&&a.publicUrl?a.publicUrl:null},async resolveVerificationUrl(e,t=300){if(!e)return null;let n=String(e).trim();if(!n||!this.isLive||!this.client)return null;let r=[],i=e=>{if(!e)return;let t=String(e).replace(/^\/+/,``).trim();if(t)if(t.startsWith(`verification_ids/`)){let e=t.slice(17);e&&r.push(e),r.push(t)}else r.push(t),r.push(`verification_ids/${t}`)};if(/^https?:\/\//i.test(n))try{let e=new URL(n),t=decodeURIComponent(e.pathname||``),r=t.match(/\/verification_ids\/(.+)$/i);r&&r[1]&&i(r[1]);let a=t.match(/\/storage\/v1\/object\/public\/verification_ids\/(.+)$/i);a&&a[1]&&i(a[1]);let o=t.match(/\/storage\/v1\/object\/sign\/verification_ids\/(.+)$/i);o&&o[1]&&i(o[1])}catch(e){console.warn(`[API] Could not parse legacy verification URL:`,e)}else i(n);let a=new Set;for(let e of r){if(!e||a.has(e))continue;a.add(e);let{data:n,error:r}=await this.client.storage.from(`verification_ids`).createSignedUrl(e,t);if(!r&&n&&n.signedUrl)return n.signedUrl}for(let e of a){let{data:t}=this.client.storage.from(`verification_ids`).getPublicUrl(e);if(t&&t.publicUrl)return t.publicUrl}return console.error(`[API] Failed to sign verification URL. Reference:`,n),null},async fetchComments(e){if(!this.isLive)return[];try{let{data:t,error:n}=await this.client.from(`comments`).select(`*`).eq(`spill_id`,e).order(`created_at`,{ascending:!0});if(n)throw n;return t||[]}catch(e){return console.error(`[API] fetchComments error:`,e),[]}},async postComment(e,t,n,r){if(!this.isLive)return!1;try{let i=await this.getCurrentUserId();if(!i)return!1;let{error:a}=await this.client.from(`comments`).insert([{auth_id:i,spill_id:e,body:t,alias:n,alias_emoji:r}]);if(a)throw a;return!0}catch(e){return console.error(`[API] postComment error:`,e),!1}},async reactToSpill(e,t=null,n=null){if(!this.isLive)return{ok:!0,reactions:null};try{if(!await this.getCurrentUserId())return{ok:!1,error:`unauthorized`};let{data:n,error:r}=await this.client.rpc(`set_spill_reaction`,{p_spill_id:e,p_reaction:t||null});if(r)throw r;let i=Array.isArray(n)?n[0]:n;return{ok:!0,reactions:i&&i.reactions?i.reactions:null}}catch(r){if(console.error(`[API] reactToSpill error:`,r),this.ALLOW_INSECURE_DB_FALLBACK)try{let{data:r,error:i}=await this.client.from(`spills`).select(`reactions`).eq(`spill_id`,e).single();if(i)throw i;let a=r.reactions||{sip:0,fire:0,shook:0,dead:0,cap:0};n&&(a[n]=Math.max((a[n]||0)-1,0)),t&&(a[t]=(a[t]||0)+1);let{error:o}=await this.client.from(`spills`).update({reactions:a}).eq(`spill_id`,e);if(o)throw o;return{ok:!0,reactions:a}}catch(e){console.error(`[API] reactToSpill fallback error:`,e)}return{ok:!1,error:r}}},async submitReport(e,t){if(!this.isLive)return!1;try{let n=await this.getCurrentUserId();if(!n)return!1;let{error:r}=await this.client.from(`reports`).insert([{spill_id:e,reason:t,auth_id:n,status:`open`}]);if(r)throw r;return!0}catch(e){return console.error(`[API] submitReport error:`,e),!1}},async fetchReports(){if(!this.isLive||!await this._requireAdmin())return[];try{let{data:e,error:t}=await this.client.from(`reports`).select(`*`).order(`created_at`,{ascending:!1}).limit(200);if(t)throw t;return e||[]}catch(e){return console.error(`[API] fetchReports error:`,e),[]}},async resolveReport(e,t=`resolved`){return!this.isLive||!e||!await this._requireAdmin()?!1:(await this._callAdminRpc(`admin_resolve_report`,{p_report_id:e,p_status:t},async()=>{let{error:n}=await this.client.from(`reports`).update({status:t}).eq(`id`,e).eq(`status`,`open`);return!n})).ok},async deleteSpill(e){return!this.isLive||!await this._requireAdmin()?!1:(await this._callAdminRpc(`admin_delete_spill`,{p_spill_id:e},async()=>{let{error:t}=await this.client.from(`spills`).delete().eq(`spill_id`,e);return!t})).ok},async deleteComment(e){return!this.isLive||!await this._requireAdmin()?!1:(await this._callAdminRpc(`admin_delete_comment`,{p_comment_id:e},async()=>{let{error:t}=await this.client.from(`comments`).delete().eq(`id`,e);return!t})).ok},async banUser(e){return this.setUserVerificationStatus(e,`banned`)}},G.init()})),K,le=t((()=>{U(),K={PREFIX:`teaspill_`,_jsonColleges:[],_jsonLoaded:!1,get(e){try{let t=localStorage.getItem(this.PREFIX+e);return t?JSON.parse(t):null}catch{return null}},set(e,t){try{localStorage.setItem(this.PREFIX+e,JSON.stringify(t))}catch(e){console.warn(`[Storage] quota exceeded or unavailable:`,e)}},remove(e){localStorage.removeItem(this.PREFIX+e)},async loadCollegesJSON(){if(!this._jsonLoaded)try{let e=await(await fetch(`data/colleges.json`)).json(),t={IIT:`🏛️`,NIT:`🎓`,IIIT:`💻`,IIM:`📊`,IISER:`🔬`,AIIMS:`🏥`,Private:`🏫`,Government:`🎓`,"Private University":`🏫`,"Deemed University":`🏫`,"State University":`📚`,"Central University":`📚`,"Central Institute":`🏛️`},n=0;this._jsonColleges=[];for(let r of e.states)for(let e of r.colleges)this._jsonColleges.push({id:`json_`+ n++,name:e.name,city:e.city,state:r.state,icon:t[e.type]||`🏫`,verified:!0});this._jsonLoaded=!0}catch(e){console.warn(`[Storage] colleges.json unavailable, using defaults:`,e)}},getUser(){return this.get(`user`)||{alias:null,aliasEmoji:`👤`,teaPoints:0,spills:0,reactions:0,badges:[`first_visit`],joined:new Date().toISOString(),college:null,department:null,savedSpills:[],mySpillIds:[],myReactions:{},followedPages:[],joinedGroups:[],subscribedChannels:[],reportedSpills:[],friends:[],friendRequestsSent:[],friendRequestsReceived:[]}},_cloudSyncTimer:null,saveUser(e,t=!1){this.set(`user`,e),!t&&window.API&&API.client&&(clearTimeout(this._cloudSyncTimer),this._cloudSyncTimer=setTimeout(()=>{let e=this.getUser(),t={alias:e.alias,aliasEmoji:e.aliasEmoji,teaPoints:e.teaPoints||0,spills:e.spills||0,reactions:e.reactions||0,joined:e.joined||new Date().toISOString(),collegeName:e.collegeName||null,department:e.department||null};API.client.auth.updateUser({data:{tea_profile:t}}).catch(e=>console.warn(`[Cloud Sync] Meta backup failed:`,e));let n={savedSpills:e.savedSpills||[],mySpillIds:e.mySpillIds||[],myReactions:e.myReactions||{},badges:e.badges||[],blockedUsers:e.blockedUsers||[],followedPages:e.followedPages||[],joinedGroups:e.joinedGroups||[],subscribedChannels:e.subscribedChannels||[],reportedSpills:e.reportedSpills||[]};API.syncUserPreferences(n)},1500))},getAllUsers(){let e=this.get(`users`)||[];if(e.length===0){for(let t=0;t<8;t++){let n=C[t%C.length],r=w[t%w.length];e.push({id:`u_`+t,alias:`${n} ${r}`,aliasEmoji:`👻`,teaPoints:Math.floor(Math.random()*500),friends:[],friendRequestsReceived:[],friendRequestsSent:[],collegeName:`IIT Delhi`})}this.set(`users`,e)}let t=this.getUser();return t.id&&!e.find(e=>e.id===t.id)&&(e.push(t),this.set(`users`,e)),e},getUserById(e){return this.getUser().id===e?this.getUser():this.getAllUsers().find(t=>t.id===e)},saveUserById(e){if(this.getUser().id===e.id){this.saveUser(e);return}let t=this.getAllUsers(),n=t.findIndex(t=>t.id===e.id);n!==-1&&(t[n]=e,this.set(`users`,t))},sendFriendRequest(e,t){window.API&&API.isLive&&API.sendFriendRequest(t);let n=this.getUserById(e),r=this.getUserById(t);!n||!r||(n.friendRequestsSent.includes(t)||n.friendRequestsSent.push(t),r.friendRequestsReceived.includes(e)||(r.friendRequestsReceived.push(e),r.notifications||=[],r.notifications.push({id:Utils.uid(),type:`friend_request`,actorId:e,actorName:n.alias,read:!1,timeAgo:`Just now`,timestamp:Date.now()})),this.saveUserById(n),this.saveUserById(r))},acceptFriendRequest(e,t){window.API&&API.isLive&&API.updateFriendshipStatus(e,`accepted`);let n=this.getUserById(e),r=this.getUserById(t);!n||!r||(n.friendRequestsSent=n.friendRequestsSent.filter(e=>e!==t),n.friendRequestsReceived=n.friendRequestsReceived.filter(e=>e!==t),r.friendRequestsSent=r.friendRequestsSent.filter(t=>t!==e),r.friendRequestsReceived=r.friendRequestsReceived.filter(t=>t!==e),n.friends.includes(t)||n.friends.push(t),r.friends.includes(e)||r.friends.push(e),n.notifications||=[],n.notifications.push({id:Utils.uid(),type:`friend_accept`,actorId:t,actorName:r.alias,read:!1,timeAgo:`Just now`,timestamp:Date.now()}),this.saveUserById(n),this.saveUserById(r))},declineFriendRequest(e,t){window.API&&API.isLive&&API.updateFriendshipStatus(e,`declined`);let n=this.getUserById(t),r=this.getUserById(e);n&&(n.friendRequestsReceived=n.friendRequestsReceived.filter(t=>t!==e),this.saveUserById(n)),r&&(r.friendRequestsSent=r.friendRequestsSent.filter(e=>e!==t),this.saveUserById(r))},removeFriend(e,t){window.API&&API.isLive&&API.updateFriendshipStatus(t,`declined`);let n=this.getUserById(e),r=this.getUserById(t);n&&(n.friends=n.friends.filter(e=>e!==t),this.saveUserById(n)),r&&(r.friends=r.friends.filter(t=>t!==e),this.saveUserById(r))},blockUser(e){let t=this.getUser();t.blockedUsers||=[],t.blockedUsers.includes(e)||(t.blockedUsers.push(e),this.saveUser(t))},unblockUser(e){let t=this.getUser();t.blockedUsers&&(t.blockedUsers=t.blockedUsers.filter(t=>t!==e),this.saveUser(t))},getChats(){return this.get(`chats`)||[]},saveChats(e){this.set(`chats`,e)},getChatBetween(e,t){let n=this.getChats(),r=n.find(n=>n.participants.includes(e)&&n.participants.includes(t));return r||(r={id:Utils.uid(),participants:[e,t],messages:[],updatedAt:Date.now()},n.push(r),this.saveChats(n)),r},sendMessage(e,t,n){let r=this.getChats(),i=r.find(t=>t.id===e);if(!i)return null;let a={id:Utils.uid(),senderId:t,text:n,timestamp:Date.now(),read:!1};return i.messages.push(a),i.updatedAt=Date.now(),this.saveChats(r),a},markChatRead(e,t){let n=this.getChats(),r=n.find(t=>t.id===e);if(!r)return;let i=!1;r.messages.forEach(e=>{e.senderId!==t&&!e.read&&(e.read=!0,i=!0)}),i&&this.saveChats(n)},_spillsCache:null,getSpills(){if(this._spillsCache)return this._spillsCache;let e=this.get(`spills`)||[],t=[...e],n=new Set(e.map(e=>e.id));return z.forEach(e=>{n.has(e.id)||t.push(e)}),this._spillsCache=t,this._spillsCache},saveSpills(e){this._spillsCache=e,this.set(`spills`,e)},async addSpill(e){if(window.App&&App.isReadOnly&&App.isReadOnly())return window.Utils&&Utils.toast&&Utils.toast(`Your account is pending verification. You cannot post yet.`,`error`),{ok:!1,error:`Your account is pending verification.`};if(window.API&&API.isLive&&API.client){let t=await API.getCurrentUserId();if(!t)return{ok:!1,error:`You must be signed in to post.`};let n=typeof API.getMyProfile==`function`?await API.getMyProfile(t):null;if(!n)return{ok:!1,error:`Could not load your profile details.`};let r=String(n.college_name||``).trim();if(!r)return{ok:!1,error:`Please complete your college profile details first.`};let i=Array.isArray(e.mediaUrls)?e.mediaUrls:[],a=this._buildCollegeIdFromName(r),o=String(n.username||e.alias||`Tea User`).trim()||`Tea User`,s={spill_id:e.id,user_id:t,college_id:a,college_name:r,department:n.department||null,section:n.section||null,category:e.category,title:e.title,body:e.body,alias:o,alias_emoji:`👤`,media_urls:i,self_destruct:e.selfDestruct||!1,reactions:{sip:0,fire:0,shook:0,dead:0,cap:0}},{error:c}=await API.client.from(`spills`).insert([s]);return c?(console.warn(`[Storage] Failed to push spill to Supabase:`,c),/media_urls/i.test(c.message||``)&&/column/i.test(c.message||``)?{ok:!1,error:`Database missing spill image column. Run the spill media SQL migration.`}:{ok:!1,error:c.message||`Cloud write failed`,raw:c}):(await this.syncSpillsFromCloud(),{ok:!0})}let t=this.getSpills();return e.alias=e.alias||`Tea User`,e.aliasEmoji=`👤`,e.mediaUrls=Array.isArray(e.mediaUrls)?e.mediaUrls:[],t.unshift(e),this.saveSpills(t),{ok:!0}},removeSpill(e){let t=this.getSpills();return t=t.filter(t=>t.id!==e),this.saveSpills(t),API.isLive&&API.client&&API.client.from(`spills`).delete().eq(`spill_id`,e).then(({error:e})=>{e&&console.warn(`[Storage] Failed to delete spill from Supabase:`,e)}),t},async syncSpillsFromCloud(){if(!(!API.isLive||!API.client))try{let{data:e,error:t}=await API.client.from(`spills`).select(`*`).order(`created_at`,{ascending:!1});if(t){console.warn(`[Storage] Supabase sync failed:`,t);return}let n=e.map(e=>({id:e.spill_id,userId:e.user_id,collegeId:e.college_id,collegeName:e.college_name,department:e.department,section:e.section,category:e.category,title:e.title,body:e.body,alias:e.alias||`Tea User`,aliasEmoji:e.alias_emoji||`👤`,mediaUrls:Array.isArray(e.media_urls)?e.media_urls:[],selfDestruct:e.self_destruct,reactions:e.reactions||{sip:0,fire:0,shook:0,dead:0,cap:0},createdAt:new Date(e.created_at).getTime()})),r=[...n],i=new Set(n.map(e=>e.id));z.forEach(e=>{i.has(e.id)||r.push(e)}),this.saveSpills(r);let a=await API.getCurrentUserId();if(a){let e=n.filter(e=>e.userId===a).map(e=>e.id),t=this.getUser();t.mySpillIds=e,t.spills=e.length,this.saveUser(t,!0)}console.log(`[Storage] Live spills synced from Supabase.`)}catch(e){console.warn(`[Storage] Background sync exception:`,e)}},_customCollegesCache:null,getColleges(){this._customCollegesCache||=this.get(`custom_colleges`)||[];let e=this._customCollegesCache,t=[...O,...this._jsonColleges,...e],n=new Set;return t.filter(e=>{let t=e.name.toLowerCase();return n.has(t)?!1:(n.add(t),!0)})},addCollege(e){return this._customCollegesCache||=this.get(`custom_colleges`)||[],this._customCollegesCache.push(e),this.set(`custom_colleges`,this._customCollegesCache),this.getColleges()},_pagesCache:null,_groupsCache:null,_channelsCache:null,getPages(){return this._pagesCache||=this.get(`pages`)||[...B],this._pagesCache},getGroups(){return this._groupsCache||=this.get(`groups`)||[...V],this._groupsCache},getChannels(){return this._channelsCache||=this.get(`channels`)||[...H],this._channelsCache},savePages(e){this._pagesCache=e,this.set(`pages`,e)},saveGroups(e){this._groupsCache=e,this.set(`groups`,e)},saveChannels(e){this._channelsCache=e,this.set(`channels`,e)},_buildCollegeIdFromName(e){let t=String(e||``).toLowerCase().trim().replace(/[^a-z0-9]+/g,`_`).replace(/^_+|_+$/g,``);return t?`profile_${t}`:`profile_${Date.now()}`},getReports(){return this.get(`reports`)||[]},addReport(e){let t=this.getReports();t.push(e),this.set(`reports`,t)},getAwards(){return this.get(`awards`)||[]},saveAwards(e){this.set(`awards`,e)},_generateAlias(){return`${C[Math.floor(Math.random()*C.length)]} ${w[Math.floor(Math.random()*w.length)]}`}}})),q,ue=t((()=>{q={currentPage:`feed`,previousPage:`feed`,history:[],verificationStatus:`unverified`,_liveSyncTimer:null,_onboardingAlias:null,_onboardingEmoji:null,async init(){await this._tryHybridHostedTakeover()||(await Storage.loadCollegesJSON(),setTimeout(async()=>{try{let e=document.getElementById(`splash-screen`);e&&e.classList.add(`hidden`);let t=await API.getUserSession();if(t&&API.client)try{let{data:e,error:n}=await API.client.auth.getUser();if(n||!e||!e.user)if(n&&(n.status===0||n.message&&n.message.toLowerCase().includes(`fetch`)))console.warn(`[App] Network error during session validation, keeping session alive.`);else{console.warn(`[App] Session token is stale / revoked. Forcing re-login.`),t=null,API.setSession(null);let e=[];for(let t=0;t<localStorage.length;t++){let n=localStorage.key(t);n&&(n.startsWith(`sb-`)||n.startsWith(`teaspill_`))&&e.push(n)}e.forEach(e=>localStorage.removeItem(e))}}catch(e){console.warn(`[App] Session validation failed:`,e),e.message&&e.message.toLowerCase().includes(`fetch`)||(t=null,API.setSession(null))}if(!t){await API.showLoginScreen()||(console.warn(`[App] Login screen unavailable. Showing login-required screen.`),this._showLoginRequiredScreen());return}if(this.session=t,window.API&&typeof API.setSession==`function`&&API.setSession(t),t.user&&t.user.user_metadata&&t.user.user_metadata.tea_profile){let e={...Storage.getUser(),...t.user.user_metadata.tea_profile};Storage.saveUser(e,!0)}let n=await API.getOrCreateUserProfile(t.user.id);if(n){let e={...Storage.getUser()};n.username&&(e.alias=n.username),n.college_name&&(e.collegeName=n.college_name),n.department&&(e.department=n.department),n.preferences&&typeof n.preferences==`object`&&Object.assign(e,n.preferences),Storage.saveUser(e,!0)}window.API&&API.subscribeToLiveNotifications&&API.subscribeToLiveNotifications(t.user.id,e=>{typeof Utils<`u`&&Utils.toast&&Utils.toast(`🔔 ${e.title}: ${e.body}`,`success`),document.visibilityState===`hidden`&&`Notification`in window&&Notification.permission===`granted`&&new Notification(e.title||`Tea Spill`,{body:e.body||`You have a new notification.`,icon:`/branding/icon-192x192.png`})}),this._setupCapacitorPush(),this._setupWebPush(),this._syncSpillsFromCloudWithTimeout();let r=await API.checkVerificationStatus(t.user.id);if(this.isAdmin=!!(r&&r.isAdmin),this.isAdmin){let e=document.getElementById(`admin-nav-item`);e&&(e.style.display=`block`)}if(r&&r.status===`banned`){document.body.innerHTML=`
            <div style="height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#000; color:#ff4444; text-align:center; padding:20px;">
              <div style="font-size:4rem; margin-bottom:20px;">🚫</div>
              <h1 style="font-size:2rem; margin-bottom:10px;">ACCESS DENIED</h1>
              <p style="color:#aaa; font-size:1.1rem; max-width:400px; line-height:1.5;">Your account has been permanently suspended for violating community guidelines.</p>
            </div>
          `;return}if(r&&r.status===`unverified`)this._showOnboarding();else{let e=r&&r.status?r.status:`pending`;e===`verified`&&typeof Utils<`u`&&Utils.toast&&Utils.toast(`Welcome back! Automatically signed in.`,`success`),this._enterApp(e)}}catch(e){console.error(`[App] Bootstrap error:`,e),this._showLoginRequiredScreen()}},1800))},async _setupCapacitorPush(){try{let e=window.Capacitor;if(!e||!e.isNativePlatform()||e.getPlatform()===`web`)return;let{PushNotifications:t}=e.Plugins;if(!t)return;let n=await t.checkPermissions();if(n.receive===`prompt`&&(n=await t.requestPermissions()),n.receive!==`granted`){console.warn(`User denied push notification permissions`);return}await t.register(),t.addListener(`registration`,async e=>{console.log(`[Push] Registration Token:`,e.value),window.API&&API.registerPushToken&&await API.registerPushToken(e.value)}),t.addListener(`registrationError`,e=>{console.error(`[Push] Registration error:`,e.error)}),t.addListener(`pushNotificationReceived`,e=>{console.log(`[Push] Received push in foreground:`,e),typeof Utils<`u`&&Utils.toast}),t.addListener(`pushNotificationActionPerformed`,e=>{console.log(`[Push] Notification action performed:`,e.actionId,e.inputValue)})}catch(e){console.warn(`[App] Push notifications setup aborted (not native or feature missing):`,e)}},async _setupWebPush(){let e=window.Capacitor;if(!(e&&e.isNativePlatform()&&e.getPlatform()!==`web`)){if(!(`Notification`in window)||!(`serviceWorker`in navigator)){console.log(`Web Push not supported in this browser.`);return}try{let e=await navigator.serviceWorker.register(`/sw.js`);if(console.log(`[Web Push] Service Worker registered:`,e),Notification.permission===`default`){let e=await Notification.requestPermission();console.log(`[Web Push] Permission:`,e)}}catch(e){console.error(`[Web Push] Setup failed:`,e)}}},_showOnboarding(){let e=document.getElementById(`onboarding-screen`);if(!e){this._enterApp(`unverified`);return}document.getElementById(`sidebar`).style.display=`none`,document.getElementById(`main-content`).style.display=`none`,document.getElementById(`bottom-nav`).style.display=`none`,e.classList.remove(`hidden`),e.classList.add(`visible`),this._bindOnboarding()},_bindOnboarding(){let e=document.getElementById(`onboarding-realname`),t=document.getElementById(`onboarding-college`),n=document.getElementById(`onboarding-department`);document.getElementById(`onboarding-section`);let r=document.getElementById(`onboarding-dob`),i=document.getElementById(`onboarding-id-file`),a=document.getElementById(`onboarding-submit-verification`),o=document.getElementById(`dob-error`),s=()=>{let s=!0;if(o.style.display=`none`,e.value.trim()||(s=!1),t.value.trim()||(s=!1),n.value.trim()||(s=!1),!r.value)s=!1;else{let e=new Date(r.value),t=Date.now()-e.getTime();Math.abs(new Date(t).getUTCFullYear()-1970)<13&&(o.style.display=`block`,s=!1)}(!i.files||i.files.length===0)&&(s=!1),a.disabled=!s};e.addEventListener(`input`,s),t.addEventListener(`input`,s),n.addEventListener(`input`,s),r.addEventListener(`change`,s),i.addEventListener(`change`,s),a.addEventListener(`click`,()=>{a.disabled||this._completeOnboarding()})},async _completeOnboarding(){let e=document.getElementById(`onboarding-realname`).value.trim(),t=document.getElementById(`onboarding-college`).value.trim(),n=document.getElementById(`onboarding-department`).value.trim(),r=document.getElementById(`onboarding-section`).value.trim(),i=document.getElementById(`onboarding-id-file`),a=document.getElementById(`onboarding-dob`),o=document.getElementById(`onboarding-submit-verification`),s=i.files[0];o.innerHTML=`Uploading... ☕`,o.disabled=!0;let c=await API.uploadCollegeId(s);if(!c){alert(`Failed to upload ID. Please try again.`),o.innerHTML=`Submit for Verification →`,o.disabled=!1;return}if(o.innerHTML=`Verifying... ✨`,!await API.submitVerificationDetails(this.session.user.id,a.value,c,e,t,n,r)){o.innerHTML=`Submit for Verification →`,o.disabled=!1;return}let l=Storage.getUser();l.collegeName=t,l.department=n,Storage.saveUser(l),localStorage.setItem(`ts_onboarded`,`1`);let u=document.getElementById(`onboarding-screen`);u.classList.remove(`visible`),u.classList.add(`hidden`),setTimeout(()=>{this._enterApp(`pending`)},500)},async _enterApp(e=`pending`){this.verificationStatus=e,document.getElementById(`sidebar`).style.display=``,document.getElementById(`main-content`).style.display=``,document.getElementById(`bottom-nav`).style.display=``;let t=Storage.getUser();t.alias||(t.aliasEmoji=`👤`),Storage.saveUser(t,!0);try{Spill.init()}catch(e){console.error(`[App] Spill init failed:`,e)}this._updateSidebarProfile(),this._bindNavigation(),this.isReadOnly()&&document.querySelectorAll(`[data-action="new-spill"]`).forEach(e=>{e.style.opacity=`0.5`,e.addEventListener(`click`,e=>{e.preventDefault(),e.stopPropagation(),Utils.toast(`Your account is pending verification. You can read, but you cannot post yet!`,`error`)},{capture:!0})});try{let e=new URLSearchParams(window.location.search).get(`spill`);e?this.navigate(`reader`,e):this.navigate(`feed`)}catch(e){console.error(`[App] Feed navigation failed:`,e),this._renderEmergencyFeed()}this._syncSpillsFromCloudWithTimeout().then(e=>{e&&this.currentPage===`feed`&&typeof Feed<`u`&&Feed.render&&Feed.render()}),this._startLiveSyncLoop()},async _syncSpillsFromCloudWithTimeout(e=4e3){if(!window.Storage||typeof Storage.syncSpillsFromCloud!=`function`)return!1;let t=null,n=new Promise(n=>{t=setTimeout(()=>n(!1),e)}),r=(async()=>{try{return await Storage.syncSpillsFromCloud(),!0}catch(e){return console.warn(`[App] Cloud sync failed:`,e),!1}finally{t&&clearTimeout(t)}})();return Promise.race([r,n])},_renderEmergencyFeed(){let e=document.getElementById(`page-feed`);e&&(e.innerHTML=`
      <div class="empty-state" style="margin-top:20px;">
        <div class="empty-state-icon">☕</div>
        <div class="empty-state-title">Feed is starting</div>
        <div class="empty-state-text">Please reopen the app if content does not appear in a few seconds.</div>
      </div>
    `,this._showPage(`feed`),this._setActiveNav(`feed`))},_showLoginRequiredScreen(){let e=document.getElementById(`login-screen`);document.getElementById(`sidebar`).style.display=`none`,document.getElementById(`main-content`).style.display=`none`,document.getElementById(`bottom-nav`).style.display=`none`,e&&(e.classList.remove(`hidden`),e.classList.add(`visible`),e.innerHTML=`
        <div class="onboarding-card" style="text-align:center; padding: 40px 30px;">
          <div style="font-size:3rem;margin-bottom:12px">☕</div>
          <h1 style="font-size:1.4rem;font-weight:900;margin-bottom:10px;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Sign In Required</h1>
          <p style="color:var(--text-tertiary);font-size:0.9rem;margin-bottom:24px;">Unable to connect to the sign-in service. Please check your internet connection and try again.</p>
          <button id="retry-login-btn" class="btn btn-primary btn-glow" style="padding: 12px 18px; width: 100%; border-radius: 20px; font-weight: 700; margin-bottom: 12px;">
            🔄 Retry
          </button>
          <button id="clear-and-retry-btn" class="btn btn-ghost" style="padding: 10px 18px; width: 100%; font-size: 0.85rem; color: var(--text-tertiary);">
            🗑️ Clear local data & retry
          </button>
        </div>
      `,document.getElementById(`retry-login-btn`)?.addEventListener(`click`,()=>{window.location.reload()}),document.getElementById(`clear-and-retry-btn`)?.addEventListener(`click`,()=>{localStorage.clear(),sessionStorage.clear(),window.location.reload()}))},async _tryHybridHostedTakeover(){let e=typeof window.TEA_SPILL_CONFIG==`object`&&window.TEA_SPILL_CONFIG?window.TEA_SPILL_CONFIG:{};if(String(e.MOBILE_OTA_MODE||`hybrid`).toLowerCase()!==`hybrid`)return!1;let t=window.location&&window.location.hostname||``;if(!(t===`localhost`||t===`127.0.0.1`))return!1;let n=window.Capacitor||null,r=n&&typeof n.getPlatform==`function`?n.getPlatform():`web`;if(!(r===`android`||r===`ios`)||sessionStorage.getItem(`ts_hybrid_remote_attempted`)===`1`)return!1;sessionStorage.setItem(`ts_hybrid_remote_attempted`,`1`);let i=String(e.MOBILE_REMOTE_APP_URL||``).trim();if(!i||!/^https:\/\//i.test(i))return!1;let a=Number.parseInt(e.MOBILE_REMOTE_BOOT_TIMEOUT_MS,10)||2500,o=new AbortController,s=setTimeout(()=>o.abort(),a);try{await fetch(i,{method:`GET`,mode:`no-cors`,cache:`no-store`,signal:o.signal});let e=i.includes(`?`)?`&`:`?`;return window.location.replace(`${i}${e}mobile_mode=hybrid`),!0}catch(e){return console.info(`[App Hybrid] Remote app unavailable. Staying on local bundle.`,e),!1}finally{clearTimeout(s)}},isReadOnly(){return this.verificationStatus!==`verified`},requireVerified(e=`do that`){return this.isReadOnly()?(typeof Utils<`u`&&Utils.toast&&Utils.toast(`Your account is pending verification. You cannot ${e} yet.`,`error`),!1):!0},navigate(e,t,n={}){!n.skipHistory&&this.currentPage&&(e!==this.currentPage||t!=null)&&this.history.push({page:this.currentPage,data:null}),this.previousPage=this.currentPage,this.currentPage=e,this._showPage(e),this._setActiveNav(e);let r=document.getElementById(`sidebar`);r&&r.classList.remove(`open`),window.scrollTo({top:0,behavior:`smooth`}),setTimeout(()=>{switch(e){case`feed`:Feed.render();break;case`explore`:Explore.render(t);break;case`colleges`:College.render();break;case`college-detail`:College.renderDetail(t);break;case`pages`:Pages.renderPages();break;case`groups`:Pages.renderGroups();break;case`channels`:Pages.renderChannels();break;case`notifications`:Notifications.render();break;case`chat-inbox`:Chat.renderInbox();break;case`chat-thread`:Chat.renderThread(t);break;case`profile`:Profile.render(t);break;case`reader`:Reader.render(t);break;case`admin`:this.isAdmin&&Admin.render();break;default:Feed.render()}},10)},goBack(){let e=this.history.pop();for(;e&&e.page===this.currentPage&&this.history.length>0;)e=this.history.pop();e?this.navigate(e.page,e.data,{skipHistory:!0}):this.navigate(`feed`,null,{skipHistory:!0})},_showPage(e){document.querySelectorAll(`.page`).forEach(e=>e.classList.remove(`active`));let t=document.getElementById(`page-`+e);t&&t.classList.add(`active`)},_setActiveNav(e){document.querySelectorAll(`.sidebar-nav .nav-link`).forEach(e=>e.classList.remove(`active`));let t=document.getElementById(`nav-`+e);t&&t.classList.add(`active`),document.querySelectorAll(`.bnav-link`).forEach(e=>e.classList.remove(`active`));let n=document.getElementById(`bnav-`+e);n&&n.classList.add(`active`);let r=document.querySelector(`.profile-link`);r&&r.classList.toggle(`active`,e===`profile`)},_updateSidebarProfile(){let e=Storage.getUser(),t=document.getElementById(`sidebar-avatar`),n=document.getElementById(`sidebar-username`),r=document.getElementById(`sidebar-points`);t&&(t.textContent=e.aliasEmoji||`👤`),n&&(n.textContent=e.alias||`Anonymous`),r&&(r.textContent=(e.teaPoints||0)+` 🍵`)},_bindNavigation(){document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-navigate]`);if(t){e.preventDefault(),this.navigate(t.dataset.navigate);return}if(e.target.closest(`[data-action="new-spill"]`)){if(e.preventDefault(),!this.requireVerified(`create a new spill`))return;Spill.open();return}let n=e.target.closest(`.spill-card`);if(n&&!e.target.closest(`button, .reaction-picker, .post-more-menu, a`)){e.preventDefault(),this.navigate(`reader`,n.dataset.spillId);return}let r=e.target.closest(`.college-card, .leaderboard-item[data-college]`);if(r&&r.dataset.college){typeof College<`u`&&College.renderDetail(r.dataset.college);return}let i=e.target.closest(`.community-card[data-page-id]`);if(i&&!e.target.closest(`button`)){typeof Pages<`u`&&Pages.renderPageDetail(i.dataset.pageId);return}let a=e.target.closest(`.community-card[data-group-id]`);if(a&&!e.target.closest(`button`)){typeof Pages<`u`&&Pages.renderGroupDetail(a.dataset.groupId);return}let o=e.target.closest(`.community-card[data-channel-id]`);if(o&&!e.target.closest(`button`)){typeof Pages<`u`&&Pages.renderChannelDetail(o.dataset.channelId);return}}),document.addEventListener(`dblclick`,e=>{let t=e.target.closest(`.spill-card`);if(t&&!e.target.closest(`button, .post-action-row, .reaction-picker, .post-more-menu, a`)&&typeof Feed<`u`){Feed.selectReaction(e,t.dataset.spillId,`sip`);let n=document.createElement(`div`);n.textContent=`☕`,n.style.position=`fixed`,n.style.left=`${e.clientX}px`,n.style.top=`${e.clientY}px`,n.style.transform=`translate(-50%, -50%)`,n.style.fontSize=`3rem`,n.style.zIndex=`9999`,n.style.pointerEvents=`none`,n.style.animation=`floatUp 0.8s ease-out forwards`,document.body.appendChild(n),setTimeout(()=>n.remove(),800)}});let e=document.getElementById(`btn-menu`);e&&e.addEventListener(`click`,()=>{document.getElementById(`sidebar`).classList.toggle(`open`)}),document.addEventListener(`click`,e=>{let t=document.getElementById(`sidebar`),n=document.getElementById(`btn-menu`);t&&n&&t.classList.contains(`open`)&&!t.contains(e.target)&&!n.contains(e.target)&&t.classList.remove(`open`)}),document.addEventListener(`keydown`,e=>{if(e.key===`Escape`){Spill.close();let e=document.getElementById(`report-modal`);e&&e.classList.add(`hidden`);let t=document.getElementById(`share-modal`);t&&t.classList.add(`hidden`)}});let t=0,n=0;document.addEventListener(`touchstart`,e=>{t=e.touches[0].clientX,n=e.touches[0].clientY},{passive:!0}),document.addEventListener(`touchend`,e=>{if(t>30)return;let r=e.changedTouches[0].clientX,i=e.changedTouches[0].clientY,a=r-t,o=i-n;if(a>80&&Math.abs(o)<40){let e=[`spill-modal`,`report-modal`,`share-modal`],t=!1;e.forEach(e=>{let n=document.getElementById(e);n&&!n.classList.contains(`hidden`)&&(e===`spill-modal`?Spill.close():n.classList.add(`hidden`),t=!0)}),t||this.goBack()}}),window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App&&window.Capacitor.Plugins.App.addListener(`backButton`,()=>{let e=document.getElementById(`spill-composer`);if(e&&!e.classList.contains(`hidden`)){Spill.close();return}let t=document.getElementById(`report-modal`);if(t&&!t.classList.contains(`hidden`)){t.classList.add(`hidden`);return}let n=document.getElementById(`share-modal`);if(n&&!n.classList.contains(`hidden`)){n.classList.add(`hidden`);return}this.history&&this.history.length>0?this.goBack():this.currentPage&&this.currentPage!==`feed`?this.navigate(`feed`,null,{skipHistory:!0}):window.Capacitor.Plugins.App.exitApp()})},_startLiveSyncLoop(){if(this._liveSyncTimer||!window.API||!API.isLive)return;let e=async()=>{await Storage.syncSpillsFromCloud(),this.currentPage===`feed`&&typeof Feed<`u`&&Feed.render&&Feed.render()};this._liveSyncTimer=setInterval(e,15e3),document.addEventListener(`visibilitychange`,()=>{document.hidden||e()})}},document.addEventListener(`DOMContentLoaded`,()=>q.init())})),de,fe=t((()=>{U(),de={currentSort:`trending`,currentCategory:`all`,activeReactionPickerSpillId:null,activePostMenuSpillId:null,limit:50,_longPressTimer:null,_longPressTriggered:!1,_longPressSpillId:null,_globalDismissBound:!1,render(){this.limit=50;let e=document.getElementById(`page-feed`),t=Utils.dailyChallenge();e.innerHTML=`
      <!-- Daily Challenge -->
      <div class="daily-challenge">
        <div class="daily-challenge-label">☕ Daily Tea Challenge</div>
        <div class="daily-challenge-text">${Utils.escapeHtml(t)}</div>
        <button class="daily-challenge-btn" data-action="new-spill">Accept Challenge →</button>
      </div>

      <div class="feed-header" style="display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <h1 class="feed-title">Tea Feed</h1>
          <p class="feed-subtitle">The freshest spills from campuses across India</p>
        </div>
        <select class="feed-sort-select" id="feed-sort-select" style="margin-bottom: 2px; padding: 6px 12px; border-radius: var(--radius-full); border: 1px solid var(--border-subtle); background: var(--bg-elevated); color: var(--text-primary); font-weight: 600; outline: none; font-family: inherit; font-size: 0.85rem; cursor: pointer;">
          <option value="trending" ${this.currentSort===`trending`?`selected`:``}>🔥 Trending</option>
          <option value="hot" ${this.currentSort===`hot`?`selected`:``}>🌶️ Hot</option>
          <option value="new" ${this.currentSort===`new`?`selected`:``}>✨ New</option>
          <option value="top" ${this.currentSort===`top`?`selected`:``}>🏆 Top</option>
        </select>
      </div>

      <!-- Category Filter -->
      <div class="feed-tabs" id="feed-category-filter">
        <button class="feed-tab ${this.currentCategory===`all`?`active`:``}" data-category="all">All</button>
        ${x.map(e=>`
          <button class="feed-tab ${this.currentCategory===e.id?`active`:``}" data-category="${e.id}">${e.emoji} ${e.name}</button>
        `).join(``)}
      </div>

      <!-- Feed List -->
      <div class="feed-list" id="feed-list"></div>
    `,this._initialLoadComplete=!1,this._bindTabs(),this._renderSpills(),this._bindPullToRefresh(e)},_bindPullToRefresh(e){if(this._ptrBound)return;if(this._ptrBound=!0,!document.getElementById(`ptr-feed`)){let t=document.createElement(`div`);t.id=`ptr-feed`,t.className=`ptr-container`,t.innerHTML=`<div class="ptr-spinner">🔄</div>`,e.insertBefore(t,e.firstChild)}let t=0,n=0,r=!1;e.addEventListener(`touchstart`,e=>{window.scrollY===0&&(t=e.touches[0].clientY,r=!0)},{passive:!0}),e.addEventListener(`touchmove`,e=>{if(!r)return;n=e.touches[0].clientY;let i=n-t;if(i>0&&window.scrollY===0){e.cancelable&&e.preventDefault();let t=document.getElementById(`ptr-feed`);i>60?t.classList.add(`active`):t.classList.remove(`active`)}},{passive:!1}),e.addEventListener(`touchend`,()=>{if(!r)return;r=!1;let e=document.getElementById(`ptr-feed`);e&&e.classList.contains(`active`)&&(this._initialLoadComplete=!1,setTimeout(()=>{this._renderSpills(),e.classList.remove(`active`)},600))})},_renderSpills(){let e=document.getElementById(`feed-list`);if(!e)return;let t=Storage.getSpills(),n=Storage.getUser().blockedUsers||[];t=Utils.filterByCategory(t,this.currentCategory),t=Utils.sortSpills(t,this.currentSort),t=t.filter(e=>!n.includes(e.authorId));let r=t.slice(0,this.limit||50);if(r.length===0){e.innerHTML=`
        <div class="empty-state">
          <div class="empty-state-icon">☕</div>
          <div class="empty-state-title">No tea here yet</div>
          <div class="empty-state-text">Be the first to spill some tea in this category!</div>
        </div>
      `;return}if(!this._initialLoadComplete){e.innerHTML=`
        <div style="display:flex; flex-direction:column; gap:var(--space-md); margin-bottom:var(--space-md)">
          <div class="skeleton" style="height:150px; width:100%"></div>
          <div class="skeleton" style="height:150px; width:100%"></div>
          <div class="skeleton" style="height:150px; width:100%"></div>
        </div>
      `,setTimeout(()=>{this._initialLoadComplete=!0,this._renderSpills()},400);return}let i=r.map(e=>this._spillCard(e)).join(``);t.length>(this.limit||50)&&(i+=`
        <div id="feed-load-more" style="text-align: center; padding: var(--space-xl) 0; color: var(--text-muted);">
          Loading more tea... ☕
        </div>
      `),e.innerHTML=i;let a=document.getElementById(`feed-load-more`);a&&(this._observer&&this._observer.disconnect(),this._observer=new IntersectionObserver(e=>{e[0].isIntersecting&&this.loadMore()},{rootMargin:`400px`}),this._observer.observe(a)),this._bindCards()},loadMore(){this.limit=(this.limit||50)+50,this._renderSpills()},_spillCard(e,t={}){let n=Utils.getCollege(e.collegeId),r=Utils.getCategory(e.category),i=Utils.teaTemperature(e.reactions),a=Storage.getUser(),o=this._getMyReactionId(e.id,a),s=this._getReactionMeta(o),c=Array.isArray(a.savedSpills)&&a.savedSpills.includes(e.id),l=Array.isArray(a.reportedSpills)&&a.reportedSpills.includes(e.id),u=this.activeReactionPickerSpillId===e.id,d=this.activePostMenuSpillId===e.id,f=e.alias||`Tea User`,p=e.aliasEmoji||`👤`,m=Array.isArray(e.mediaUrls)?e.mediaUrls.filter(e=>typeof e==`string`&&(/^https?:\/\//i.test(e)||/^blob:/i.test(e))):[],h=m[0]||null;return`
      <article class="spill-card" data-spill-id="${e.id}">
        <div class="spill-card-header" style="position:relative;">
          <div class="spill-meta" style="flex:1;">
            <div class="spill-avatar">${p}</div>
            <div style="flex:1;">
              <div class="spill-author">${Utils.escapeHtml(f)}</div>
              <div class="spill-time">
                ${e.timeAgo||`Just now`} 
                ${e.selfDestruct?` · ⏱️`:``}
                ${(()=>{let t=[];return n?t.push(`🏫 ${Utils.escapeHtml(n.name)}`):e.collegeName&&t.push(`🏫 ${Utils.escapeHtml(e.collegeName)}`),r&&t.push(`${r.emoji} ${r.name}`),t.length?` · `+t.join(` | `):``})()}
              </div>
            </div>
            
            <div style="display:flex; align-items:center; gap:8px;">
              <div class="spill-temp ${i.class}">${i.label}</div>
              <button class="post-action-btn post-action-more-btn ${d?`active`:``}"
                      data-action="open-more-menu"
                      onclick="Feed.togglePostMenu(event, '${e.id}')"
                      aria-label="More actions"
                      style="padding:4px; min-height:auto;">
                <span class="post-action-icon" style="font-size: 1.25rem;">⋯</span>
              </button>
            </div>
          </div>
        </div>

        <h3 class="spill-card-title">${Utils.parseText(Utils.escapeHtml(e.title))}</h3>
        <p class="spill-card-body">${Utils.parseText(Utils.escapeHtml(e.body))}</p>
        ${h?`
          <div class="spill-media-preview">
            <img src="${Utils.escapeHtml(h)}" alt="Spill image" loading="lazy" />
            ${m.length>1?`<span class="spill-media-count">+${m.length-1}</span>`:``}
          </div>
        `:``}

        <div class="spill-card-footer" onclick="event.stopPropagation();">
          <div class="post-action-row instagram-actions" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
            <div class="action-group-left" style="display:flex; gap: 8px;">
              <button class="post-action-btn reaction-main-btn ${o?`active`:``}"
                      data-action="react-primary"
                      onmousedown="Feed.onReactionPressStart(event, '${e.id}')"
                      onmouseup="Feed.onReactionPressEnd()"
                      onmouseleave="Feed.onReactionPressCancel()"
                      ontouchstart="Feed.onReactionPressStart(event, '${e.id}')"
                      ontouchend="Feed.onReactionPressEnd()"
                      ontouchcancel="Feed.onReactionPressCancel()"
                      onclick="Feed.handleReactionTap(event, '${e.id}')"
                      ondblclick="Feed.selectReaction(event, '${e.id}', 'sip')">
                <span class="post-action-icon" style="font-size: 1.4rem;">${s?s.emoji:`🤍`}</span>
              </button>

              <button class="post-action-btn" onclick="event.stopPropagation(); App.navigate('reader', '${e.id}')" aria-label="Comment">
                <span class="post-action-icon" style="font-size: 1.4rem;">💬</span>
              </button>

              <button class="post-action-btn" onclick="Feed.shareSpill(event, '${e.id}')" aria-label="Share">
                <span class="post-action-icon" style="font-size: 1.4rem;">📤</span>
              </button>
            </div>

            <div class="action-group-right">
              <button class="post-action-btn" onclick="Feed.toggleSaveSpill(event, '${e.id}')" aria-label="Save">
                <span class="post-action-icon" style="font-size: 1.4rem;">${c?`🔖`:`📑`}</span>
              </button>
            </div>
          </div>

          ${Utils.totalReactions(e.reactions)>0?`
            <div style="font-size: 0.9rem; font-weight: 600; cursor: pointer; color: var(--text-primary); padding-left: 8px;" onclick="Feed.handleReactionTap(event, '${e.id}')">
              ${Object.entries(e.reactions||{}).filter(([e,t])=>t>0).sort((e,t)=>t[1]-e[1]).slice(0,3).map(([e])=>{let t=typeof REACTIONS<`u`?REACTIONS.find(t=>t.id===e):null;return t?t.emoji:e===`sip`?`☕`:e===`fire`?`🔥`:e===`shook`?`😱`:e===`dead`?`💀`:e===`cap`?`🧢`:`☕`}).join(``)+` `+Utils.formatNumber(Utils.totalReactions(e.reactions))+` reactions`}
            </div>
          `:`
            <div style="font-size: 0.9rem; font-weight: 500; color: var(--text-tertiary); cursor: pointer; padding-left: 8px;" onclick="Feed.handleReactionTap(event, '${e.id}')">Be the first to react</div>
          `}

          <div class="reaction-picker ${u?`open`:``}" onclick="event.stopPropagation();" style="bottom: 60px; left: 8px;">
            ${REACTIONS.map(t=>`
              <button class="reaction-picker-option ${o===t.id?`active`:``}"
                      title="${Utils.escapeHtml(t.label)}"
                      onclick="Feed.selectReaction(event, '${e.id}', '${t.id}')">
                <span>${t.emoji}</span>
                <small>${Utils.escapeHtml(t.label)}</small>
              </button>
            `).join(``)}
          </div>

          <div class="post-more-menu ${d?`open`:``}" onclick="event.stopPropagation();" style="top: 40px; right: 16px; bottom: auto;">
            <button onclick="event.stopPropagation(); App.navigate('reader', '${e.id}')">Open Post</button>
            <button onclick="Feed.toggleSaveSpill(event, '${e.id}')">${c?`Remove Bookmark`:`Bookmark Post`}</button>
            <button onclick="Feed.shareSpill(event, '${e.id}')">Share Post</button>
            <button onclick="Feed.reportSpill(event, '${e.id}')" ${l?`disabled`:``}>${l?`Reported`:`Report Post`}</button>
            ${t.isOwner?``:`<button style="color:var(--rose);" onclick="Feed.blockSpillAuthor(event, '${e.authorId}')">Block User</button>`}
          </div>

          ${t.isOwner?`
            <div class="post-owner-actions">
              <button class="reaction-btn" style="color:var(--rose); background:rgba(244,63,94,0.1);" title="Delete" onclick="event.stopPropagation(); Profile.deleteSpill('${e.id}')">
                🗑️ Delete
              </button>
            </div>
          `:``}

          ${window.App!==void 0&&App.isAdmin&&!t.isOwner?`
            <div class="post-owner-actions">
              <button class="reaction-btn" style="color:var(--rose); background:rgba(244,63,94,0.1);" title="Nuke Spill" onclick="event.stopPropagation(); Admin.nukeSpill('${e.id}')">
                🗑️ Nuke
              </button>
              ${e.userId?`
              <button class="reaction-btn" style="color:#ef4444; background:rgba(239,68,68,0.1);" title="Ban Author" onclick="event.stopPropagation(); Admin.banUser('${e.userId}')">
                🚫 Ban
              </button>
              `:``}
            </div>
          `:``}
        </div>
      </article>
    `},_getReactionMeta(e){return e&&REACTIONS.find(t=>t.id===e)||null},_getMyReactionId(e,t=null){let n=t||Storage.getUser(),r=n&&n.myReactions?n.myReactions[e]:null;return Array.isArray(r)?r.find(e=>typeof e==`string`&&e.trim())||null:typeof r==`string`&&r.trim()?r:null},_setMyReactionId(e,t,n){(!e.myReactions||typeof e.myReactions!=`object`)&&(e.myReactions={}),n?e.myReactions[t]=n:delete e.myReactions[t]},async react(e,t=null){if(window.App!==void 0&&App.requireVerified&&!App.requireVerified(`react to spills`))return;let n=Storage.getUser(),r=Storage.getSpills(),i=r.find(t=>t.id===e);if(!i||(i.reactions||={},!(!t||REACTIONS.some(e=>e.id===t))))return;let a=this._getMyReactionId(e,n),o=t;if(o&&a===o&&(o=null),!o&&!a)return;let s=null;if(window.API&&API.isLive){let t=await API.reactToSpill(e,o,a);if(!t.ok){Utils.toast(`Failed to record reaction. Please try again.`,`error`);return}s=t.reactions}this._setMyReactionId(n,e,o),s?i.reactions=s:(a&&(i.reactions[a]=Math.max((i.reactions[a]||0)-1,0)),o&&(i.reactions[o]=(i.reactions[o]||0)+1)),!a&&o?(n.teaPoints=(n.teaPoints||0)+1,n.reactions=(n.reactions||0)+1,typeof Notifications<`u`&&Notifications.addNotification(`like`,e,i.title,n.alias),Utils.toast(`Reaction added.`,`success`)):a&&!o?(n.teaPoints=Math.max((n.teaPoints||0)-1,0),n.reactions=Math.max((n.reactions||0)-1,0),Utils.toast(`Reaction removed.`,`info`)):Utils.toast(`Reaction updated.`,`success`),Storage.saveUser(n),Storage.saveSpills(r),document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills(),typeof App<`u`&&App._updateSidebarProfile&&App._updateSidebarProfile()},onReactionPressStart(e,t){e.type===`mousedown`&&e.button!==0||(e.type.startsWith(`touch`)&&e.cancelable&&e.preventDefault(),this._longPressTriggered=!1,this._longPressSpillId=t,clearTimeout(this._longPressTimer),this._longPressTimer=setTimeout(()=>{this._longPressTriggered=!0,this.activePostMenuSpillId=null,this.activeReactionPickerSpillId=t,document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills()},420))},onReactionPressEnd(){clearTimeout(this._longPressTimer)},onReactionPressCancel(){clearTimeout(this._longPressTimer)},async handleReactionTap(e,t){if(e.stopPropagation(),this._longPressTriggered&&this._longPressSpillId===t){this._longPressTriggered=!1;return}this.activePostMenuSpillId=null,this.activeReactionPickerSpillId=null;let n=this._getMyReactionId(t)?null:`sip`;await this.react(t,n)},async selectReaction(e,t,n){e.stopPropagation(),this.activeReactionPickerSpillId=null,this.activePostMenuSpillId=null,await this.react(t,n)},togglePostMenu(e,t){e.stopPropagation();let n=this.activePostMenuSpillId===t;this.activeReactionPickerSpillId=null,this.activePostMenuSpillId=n?null:t,document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills()},async shareSpill(e,t){e.stopPropagation(),this.activePostMenuSpillId=null,document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills(),App.navigate(`reader`,t),setTimeout(()=>{typeof Reader<`u`&&Reader.openShare&&Reader.openShare()},120)},toggleSaveSpill(e,t){e.stopPropagation();let n=Storage.getUser();Array.isArray(n.savedSpills)||(n.savedSpills=[]);let r=n.savedSpills.indexOf(t);r>-1?(n.savedSpills.splice(r,1),Utils.toast(`Removed from saved.`,`info`)):(n.savedSpills.push(t),Utils.toast(`Saved for later.`,`success`)),this.activePostMenuSpillId=null,Storage.saveUser(n),document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills()},reportSpill(e,t){e.stopPropagation(),this.activePostMenuSpillId=null;let n=Storage.getUser();if(Array.isArray(n.reportedSpills)&&n.reportedSpills.includes(t)){Utils.toast(`You already reported this post.`,`info`),document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills();return}App.navigate(`reader`,t),setTimeout(()=>{typeof Reader<`u`&&Reader.openReport&&Reader.openReport()},120)},blockSpillAuthor(e,t){e.stopPropagation(),this.activePostMenuSpillId=null,Storage.blockUser(t),Utils.toast(`User blocked. Their posts will be hidden.`,`success`),document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills()},_bindTabs(){let e=document.getElementById(`feed-sort-select`);e&&e.addEventListener(`change`,e=>{this.currentSort=e.target.value,this._renderSpills()});let t=document.getElementById(`feed-category-filter`);if(!t)return;t.addEventListener(`click`,e=>{let t=e.target.closest(`.feed-tab`);!t||t.dataset.category===void 0||(document.querySelectorAll(`#feed-category-filter .feed-tab`).forEach(e=>e.classList.remove(`active`)),t.classList.add(`active`),this.currentCategory=t.dataset.category,this._initialLoadComplete=!1,this._renderSpills())}),this._touchStartX=0,this._touchEndX=0;let n=document.getElementById(`feed-list`);n&&(n.addEventListener(`touchstart`,e=>{this._touchStartX=e.changedTouches[0].screenX},{passive:!0}),n.addEventListener(`touchend`,e=>{this._touchEndX=e.changedTouches[0].screenX,this._handleSwipe()},{passive:!0}))},_handleSwipe(){let e=this._touchEndX-this._touchStartX;if(Math.abs(e)<100)return;let t=Array.from(document.querySelectorAll(`#feed-category-filter .feed-tab`)),n=t.findIndex(e=>e.classList.contains(`active`));if(n!==-1){if(e<0){if(n<t.length-1){t[n+1].click();let e=document.getElementById(`feed-category-filter`);e&&(e.scrollLeft=t[n+1].offsetLeft-20)}}else if(n>0){t[n-1].click();let e=document.getElementById(`feed-category-filter`);e&&(e.scrollLeft=t[n-1].offsetLeft-20)}}},_bindCards(){this._globalDismissBound||=(document.addEventListener(`click`,e=>{let t=!1,n=e.target.closest(`.reaction-picker`),r=e.target.closest(`[data-action="react-primary"]`);!n&&!r&&this.activeReactionPickerSpillId&&(this.activeReactionPickerSpillId=null,t=!0);let i=e.target.closest(`.post-more-menu`),a=e.target.closest(`[data-action="open-more-menu"]`);!i&&!a&&this.activePostMenuSpillId&&(this.activePostMenuSpillId=null,t=!0),t&&document.getElementById(`page-feed`).classList.contains(`active`)&&this._renderSpills()}),!0)}}})),J,pe=t((()=>{J={currentSpillId:null,reactionPickerOpen:!1,moreMenuOpen:!1,_longPressTimer:null,_longPressTriggered:!1,_outsideDismissBound:!1,async render(e){this.currentSpillId!==e&&(this.reactionPickerOpen=!1,this.moreMenuOpen=!1),this.currentSpillId=e;let t=Storage.getSpills().find(t=>t.id===e);if(!t){App.navigate(`feed`);return}let n=[];n=window.API&&API.isLive?await API.fetchComments(e):t.comments||[];let r=Storage.getUser(),i=r.blockedUsers||[];n=n.filter(e=>!i.includes(e.authorId)&&!i.includes(e.auth_id));let a=Utils.getCollege(t.collegeId),o=Utils.getCategory(t.category),s=Utils.teaTemperature(t.reactions),c=t.alias||`Tea User`,l=t.aliasEmoji||`👤`,u=Array.isArray(t.mediaUrls)?t.mediaUrls.filter(e=>typeof e==`string`&&(/^https?:\/\//i.test(e)||/^blob:/i.test(e))):[],d=Feed._getMyReactionId(t.id,r),f=Feed._getReactionMeta(d),p=Array.isArray(r.savedSpills)&&r.savedSpills.includes(t.id),m=Array.isArray(r.reportedSpills)&&r.reportedSpills.includes(t.id),h=!(window.App&&App.isReadOnly&&App.isReadOnly()),g=document.getElementById(`page-reader`);g.innerHTML=`
      <div class="reader">
        <button class="reader-back" onclick="App.goBack()">← Back</button>

        <div class="reader-header">
          ${o?`<span class="reader-category">${o.emoji} ${o.name}</span>`:``}
          <h1 class="reader-title">${Utils.parseText(Utils.escapeHtml(t.title))}</h1>

          <div class="reader-meta">
            <div class="reader-author">
              <div class="reader-author-avatar">${l}</div>
              <div>
                <div class="reader-author-name">${Utils.escapeHtml(c)}</div>
                <div class="reader-author-detail">
                  ${t.timeAgo} · ${a?Utils.escapeHtml(a.name):`Unknown`}${t.department?` · `+Utils.escapeHtml(t.department):``}${t.section?` · `+Utils.escapeHtml(t.section):``}
                </div>
              </div>
            </div>
            <div class="spill-temp ${s.class}">${s.label} · ${Utils.formatNumber(s.score)}</div>
          </div>
        </div>

        <div class="reader-divider"></div>

        <div class="reader-body">${Utils.parseText(Utils.textToParagraphs(t.body))}</div>
        ${u.length?`
          <div class="reader-media-grid">
            ${u.map(e=>`<img class="reader-media-item" src="${Utils.escapeHtml(e)}" alt="Spill image" loading="lazy" />`).join(``)}
          </div>
        `:``}

        <!-- Action Bar -->
        <div class="reader-actions">
          <div class="reaction-summary-strip">
            ${REACTIONS.map(e=>`
              <span class="reaction-stat ${d===e.id?`active`:``}">
                <span>${e.emoji}</span>
                <span>${Utils.formatNumber(t.reactions?.[e.id]||0)}</span>
              </span>
            `).join(``)}
          </div>

          <div class="post-action-row">
            <button class="post-action-btn reaction-main-btn ${d?`active`:``}"
                    data-action="reader-react-primary"
                    onmousedown="Reader.onReactionPressStart(event)"
                    onmouseup="Reader.onReactionPressEnd()"
                    onmouseleave="Reader.onReactionPressCancel()"
                    ontouchstart="Reader.onReactionPressStart(event)"
                    ontouchend="Reader.onReactionPressEnd()"
                    ontouchcancel="Reader.onReactionPressCancel()"
                    onclick="Reader.handleReactionTap(event)"
                    ${h?``:`disabled`}>
              <span class="post-action-icon">${f?f.emoji:`🤍`}</span>
              <span>${f?f.label:`React`}</span>
            </button>

            <button class="post-action-btn" onclick="Reader.focusCommentInput()">
              <span class="post-action-icon">💬</span>
              <span>Comments (${n.length})</span>
            </button>

            <button class="post-action-btn" onclick="Reader.shareCard()">
              <span class="post-action-icon">📤</span>
              <span>Share</span>
            </button>

            <button class="post-action-btn post-action-more-btn ${this.moreMenuOpen?`active`:``}"
                    data-action="reader-open-more"
                    onclick="Reader.toggleMoreMenu(event)"
                    aria-label="More actions">
              <span class="post-action-icon">⋯</span>
            </button>
          </div>

          <div class="reaction-picker ${this.reactionPickerOpen?`open`:``}" onclick="event.stopPropagation();">
            ${REACTIONS.map(e=>`
              <button class="reaction-picker-option ${d===e.id?`active`:``}"
                      title="${Utils.escapeHtml(e.label)}"
                      onclick="Reader.selectReaction(event, '${e.id}')"
                      ${h?``:`disabled`}>
                <span>${e.emoji}</span>
                <small>${Utils.escapeHtml(e.label)}</small>
              </button>
            `).join(``)}
          </div>

          <div class="post-more-menu ${this.moreMenuOpen?`open`:``}" onclick="event.stopPropagation();">
            <button onclick="Reader.toggleSaveFromMenu(event)">${p?`Remove Bookmark`:`Bookmark Post`}</button>
            <button onclick="Reader.shareCardFromMenu(event)">Share Post</button>
            <button onclick="Reader.openReportFromMenu(event)" ${m?`disabled`:``}>${m?`Reported`:`Report Post`}</button>
            ${t.authorId&&t.authorId!==Storage.getUser().id?`<button style="color:var(--rose);" onclick="Reader.blockSpillAuthor(event, '${t.authorId}')">Block User</button>`:``}
          </div>
        </div>

        <!-- Comments -->
        <div class="comments-section">
          <h2 class="comments-title">💬 Comments (${n.length})</h2>

          <div class="comment-input-wrapper">
            <textarea id="comment-input" placeholder="${h?`Drop your take...`:`Verification pending. Read-only mode is active.`}" rows="2" ${h?``:`disabled`}></textarea>
            <button class="btn btn-primary btn-sm" onclick="Reader.addComment()" style="align-self:flex-end" ${h?``:`disabled`}>Send</button>
          </div>

          <div id="comments-list">
            ${n.map(e=>(e.id||=Utils.uid(),J._renderComment(e))).join(``)}
          </div>
        </div>
      </div>

      <!-- Report Modal (hidden) -->
      <div id="report-modal" class="report-modal-overlay hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:2000">
        <div style="background:var(--bg-modal);border:1px solid var(--border-default);border-radius:var(--radius-xl);padding:var(--space-2xl);max-width:400px;width:90%">
          <h3 style="margin-bottom:var(--space-lg)">🚩 Report this spill</h3>
          <div style="display:flex;flex-direction:column;gap:var(--space-sm)" id="report-options">
            <button class="btn btn-ghost" onclick="Reader.submitReport('bullying')">🎯 Bullying / Harassment</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('fake')">🧢 Fake / Misleading</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('personal_info')">🔒 Contains Personal Info</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('hate_speech')">🚫 Hate Speech</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('spam')">📧 Spam</button>
          </div>
          <button class="btn btn-ghost" onclick="Reader.closeReport()" style="margin-top:var(--space-lg);width:100%">Cancel</button>
        </div>
      </div>

      <!-- Share Card Preview (hidden) -->
      <div id="share-modal" class="share-modal-overlay hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:2000;padding:var(--space-lg)">
        <div style="background:var(--bg-modal);border:1px solid var(--border-default);border-radius:var(--radius-xl);padding:var(--space-2xl);max-width:440px;width:100%">
          <h3 style="margin-bottom:var(--space-lg)">📤 Share this spill</h3>
          
          <!-- Friends List (Populated via JS) -->
          <div id="share-friends-list" style="display:flex; overflow-x:auto; gap:var(--space-md); padding-bottom:var(--space-md); margin-bottom:var(--space-lg); border-bottom:1px solid var(--border-subtle)">
          </div>

          <div id="share-card-preview"></div>
          <div style="display:flex;gap:var(--space-md);margin-top:var(--space-lg)">
            <button class="btn btn-primary" onclick="Reader.copyShareText()" style="flex:1">📋 Copy Text</button>
            <button class="btn btn-ghost" onclick="Reader.closeShare()" style="flex:1">Close</button>
          </div>
        </div>
      </div>
    `,this._bindOutsideDismiss(),this._syncActionUi()},async react(e=null){this.currentSpillId&&(await Feed.react(this.currentSpillId,e),this.reactionPickerOpen=!1,this.moreMenuOpen=!1,await this.render(this.currentSpillId))},onReactionPressStart(e){e.type===`mousedown`&&e.button!==0||(e.type.startsWith(`touch`)&&e.cancelable&&e.preventDefault(),this._longPressTriggered=!1,clearTimeout(this._longPressTimer),this._longPressTimer=setTimeout(()=>{this._longPressTriggered=!0,this.reactionPickerOpen=!0,this.moreMenuOpen=!1,this._syncActionUi()},420))},onReactionPressEnd(){clearTimeout(this._longPressTimer)},onReactionPressCancel(){clearTimeout(this._longPressTimer)},async handleReactionTap(e){if(e.stopPropagation(),!this.currentSpillId)return;if(this._longPressTriggered){this._longPressTriggered=!1;return}let t=Feed._getMyReactionId(this.currentSpillId,Storage.getUser())?null:`sip`;await this.react(t)},async selectReaction(e,t){e.stopPropagation(),await this.react(t)},toggleMoreMenu(e){e.stopPropagation(),this.reactionPickerOpen=!1,this.moreMenuOpen=!this.moreMenuOpen,this._syncActionUi()},toggleSaveFromMenu(e){e.stopPropagation(),this.toggleSave(),this.moreMenuOpen=!1,this._syncActionUi()},blockSpillAuthor(e,t){e.stopPropagation(),this.moreMenuOpen=!1,Storage.blockUser(t),Utils.toast(`User blocked. Their posts will be hidden.`,`success`),App.goBack()},shareCardFromMenu(e){e.stopPropagation(),this.moreMenuOpen=!1,this._syncActionUi(),this.shareCard()},openReportFromMenu(e){e.stopPropagation(),this.moreMenuOpen=!1,this._syncActionUi(),this.openReport()},focusCommentInput(){let e=document.getElementById(`comment-input`);e&&(e.scrollIntoView({behavior:`smooth`,block:`center`}),e.focus())},_syncActionUi(){let e=document.getElementById(`page-reader`);if(!e||!e.classList.contains(`active`))return;let t=e.querySelector(`.reaction-picker`);t&&t.classList.toggle(`open`,this.reactionPickerOpen);let n=e.querySelector(`.post-more-menu`);n&&n.classList.toggle(`open`,this.moreMenuOpen);let r=e.querySelector(`[data-action="reader-open-more"]`);r&&r.classList.toggle(`active`,this.moreMenuOpen)},_bindOutsideDismiss(){this._outsideDismissBound||=(document.addEventListener(`click`,e=>{if(!this.currentSpillId)return;let t=document.getElementById(`page-reader`);if(!t||!t.classList.contains(`active`))return;let n=!1,r=e.target.closest(`.reaction-picker`),i=e.target.closest(`[data-action="reader-react-primary"]`);!r&&!i&&this.reactionPickerOpen&&(this.reactionPickerOpen=!1,n=!0);let a=e.target.closest(`.post-more-menu`),o=e.target.closest(`[data-action="reader-open-more"]`);!a&&!o&&this.moreMenuOpen&&(this.moreMenuOpen=!1,n=!0),n&&this._syncActionUi()}),!0)},_replyToId:null,_renderComment(e,t=0){let n=e.likedBy&&e.likedBy.includes(Storage.getUser().id||`local`),r=e.likes||0,i=`
      <div class="comment" style="${t>0?`margin-left: ${t*24}px; border-left: 2px solid var(--border-subtle); padding-left: 12px; margin-top: 8px;`:``}" ondblclick="Reader.doubleTapComment(event, '${e.id}')">
        <div class="comment-avatar">${e.alias_emoji||e.emoji||`👻`}</div>
        <div class="comment-content">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div class="comment-author">${Utils.escapeHtml(e.alias)}</div>
            ${window.App!==void 0&&App.isAdmin?`
              <div style="display:flex; gap:var(--space-xs);">
                <button class="btn-ghost" style="padding:0 var(--space-xs); font-size:12px; color:var(--rose);" onclick="Admin.nukeComment('${e.id}')" title="Delete Comment">🗑️</button>
                ${e.auth_id?`<button class="btn-ghost" style="padding:0 var(--space-xs); font-size:12px; color:#ef4444;" onclick="Admin.banUser('${e.auth_id}')" title="Ban Author">🚫</button>`:``}
              </div>
            `:``}
          </div>
          <div class="comment-time">${e.time||`A while ago`}</div>
          <div class="comment-body">${Utils.parseText(Utils.escapeHtml(e.body))}</div>
          
          <div class="comment-actions" style="display:flex; gap:16px; margin-top:8px; font-size:0.85rem; color:var(--text-muted);">
            <span style="cursor:pointer; font-weight:600; color:${n?`var(--primary)`:`inherit`};" onclick="Reader.likeComment('${e.id}')">
              ${n?`❤️`:`🤍`} ${r>0?r:`Like`}
            </span>
            <span style="cursor:pointer; font-weight:600;" onclick="Reader.prepareReply('${e.id}', '${Utils.escapeHtml(e.alias)}')">
              Reply
            </span>
          </div>
        </div>
      </div>
    `;return e.replies&&e.replies.length>0&&e.replies.forEach(e=>{i+=this._renderComment(e,t+1)}),i},likeComment(e){let t=Storage.getSpills(),n=t.find(e=>e.id===this.currentSpillId);if(!n||!n.comments)return;let r=null,i=t=>{for(let n of t){if(n.id===e)return n;if(n.replies){let e=i(n.replies);if(e)return e}}return null};if(r=i(n.comments),!r)return;let a=Storage.getUser().id||`local`;r.likedBy||=[];let o=r.likedBy.indexOf(a);o>-1?(r.likedBy.splice(o,1),r.likes=Math.max(0,(r.likes||1)-1)):(r.likedBy.push(a),r.likes=(r.likes||0)+1),Storage.saveSpills(t),this.render(this.currentSpillId)},doubleTapComment(e,t){e.stopPropagation();let n=document.createElement(`div`);n.className=`floating-tea`,n.textContent=`❤️`,n.style.left=`${e.clientX}px`,n.style.top=`${e.clientY}px`,document.body.appendChild(n),navigator.vibrate&&navigator.vibrate(50),setTimeout(()=>n.remove(),1e3);let r=Storage.getSpills(),i=r.find(e=>e.id===this.currentSpillId);if(!i||!i.comments)return;let a=null,o=e=>{for(let n of e){if(n.id===t)return n;if(n.replies){let e=o(n.replies);if(e)return e}}return null};if(a=o(i.comments),!a)return;let s=Storage.getUser().id||`local`;a.likedBy||=[],a.likedBy.includes(s)||(a.likedBy.push(s),a.likes=(a.likes||0)+1,Storage.saveSpills(r),this.render(this.currentSpillId))},prepareReply(e,t){this._replyToId=e;let n=document.getElementById(`comment-input`);n.placeholder=`Replying to ${t}...`,n.focus()},async addComment(){if(window.App!==void 0&&App.requireVerified&&!App.requireVerified(`comment on spills`))return;let e=document.getElementById(`comment-input`),t=e.value.trim();if(!t)return;let n=Storage.getUser();if(e.value=``,window.API&&API.isLive){e.disabled=!0;let r=await API.postComment(this.currentSpillId,t,n.alias,n.aliasEmoji);if(e.disabled=!1,!r){Utils.toast(`Failed to post comment`,`error`);return}}else{let e=Storage.getSpills(),r=e.find(e=>e.id===this.currentSpillId);r.comments||=[];let i={id:Utils.uid(),alias:n.alias,emoji:n.aliasEmoji,body:t,time:`Just now`,replies:[],likes:0,likedBy:[]};if(this._replyToId){let e=!1,t=n=>{for(let r of n){if(r.id===this._replyToId)return r.replies||=[],r.replies.push(i),e=!0,!0;if(r.replies&&t(r.replies))return!0}return!1};t(r.comments),e||r.comments.push(i)}else r.comments.push(i);Storage.saveSpills(e),this._replyToId=null}n.teaPoints+=2,Storage.saveUser(n);let r=Storage.getSpills().find(e=>e.id===this.currentSpillId);r&&typeof Notifications<`u`&&Notifications.addNotification(`comment`,this.currentSpillId,r.title,n.alias),Utils.toast(`💬 Comment posted!`,`success`),this.render(this.currentSpillId)},toggleSave(){let e=Storage.getUser();Array.isArray(e.savedSpills)||(e.savedSpills=[]);let t=e.savedSpills.indexOf(this.currentSpillId);t>-1?(e.savedSpills.splice(t,1),Utils.toast(`📌 Removed from saved`,`info`)):(e.savedSpills.push(this.currentSpillId),e.teaPoints+=1,Utils.toast(`🔖 Saved!`,`success`)),Storage.saveUser(e),this.render(this.currentSpillId)},openReport(){this.moreMenuOpen=!1,this.reactionPickerOpen=!1,this._syncActionUi(),document.getElementById(`report-modal`).classList.remove(`hidden`)},closeReport(){document.getElementById(`report-modal`).classList.add(`hidden`)},async submitReport(e){let t=!1;if(window.API&&API.isLive?t=await API.submitReport(this.currentSpillId,e):(Storage.addReport({spillId:this.currentSpillId,reason:e,timestamp:new Date().toISOString()}),t=!0),!t){Utils.toast(`Could not submit report right now.`,`error`);return}let n=Storage.getUser();n.reportedSpills||=[],n.reportedSpills.includes(this.currentSpillId)||n.reportedSpills.push(this.currentSpillId),Storage.saveUser(n),this.closeReport(),Utils.toast(`🚩 Report submitted. Thank you for keeping Tea Spill safe.`,`success`),this.render(this.currentSpillId)},shareCard(){let e=Storage.getSpills().find(e=>e.id===this.currentSpillId);if(!e)return;let t=Utils.getCategory(e.category),n=Utils.getCollege(e.collegeId),r=Utils.teaTemperature(e.reactions);document.getElementById(`share-card-preview`).innerHTML=`
      <div style="background:linear-gradient(135deg,#0a0a0f,#16161f);border:1px solid var(--border-default);border-radius:var(--radius-lg);padding:var(--space-xl);font-family:var(--font-family)">
        <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:var(--space-md)">
          <span style="font-size:1.2rem">☕</span>
          <span style="font-weight:800;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent">Tea Spill</span>
          <span style="margin-left:auto;font-size:var(--font-size-xs);color:var(--text-muted)">${r.label}</span>
        </div>
        ${t?`<span style="display:inline-block;font-size:var(--font-size-xs);color:var(--amber);background:var(--amber-soft);padding:2px 10px;border-radius:var(--radius-full);margin-bottom:var(--space-sm)">${t.emoji} ${t.name}</span>`:``}
        <h4 style="font-size:var(--font-size-md);font-weight:700;margin-bottom:var(--space-sm);line-height:1.4">${Utils.escapeHtml(e.title)}</h4>
        <p style="font-size:var(--font-size-sm);color:var(--text-secondary);line-height:1.5;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${Utils.escapeHtml(e.body)}</p>
        <div style="display:flex;align-items:center;gap:var(--space-md);margin-top:var(--space-md);font-size:var(--font-size-xs);color:var(--text-muted)">
          <span>${e.aliasEmoji||`👤`} ${Utils.escapeHtml(e.alias||`Tea User`)}</span>
          <span>·</span>
          <span>${n?n.name:``}</span>
          <span style="margin-left:auto">${Utils.formatNumber(Utils.totalReactions(e.reactions))} reactions</span>
        </div>
      </div>
    `;let i=document.getElementById(`share-friends-list`);if(i){let e=Storage.getUser();e.friends&&e.friends.length>0?(i.innerHTML=e.friends.map(e=>{let t=Storage.getUserById(e);return t?`
            <div style="display:flex; flex-direction:column; align-items:center; gap:var(--space-xs); cursor:pointer" onclick="Reader.sendToFriend('${e}', '${Utils.escapeHtml(t.alias)}')">
              <div class="avatar-small" style="width:48px; height:48px; font-size:1.5rem;">${t.aliasEmoji||`👻`}</div>
              <div style="font-size:var(--font-size-xs); font-weight:600; white-space:nowrap; max-width:60px; overflow:hidden; text-overflow:ellipsis;">${Utils.escapeHtml(t.alias)}</div>
              <button class="btn btn-primary btn-sm" style="padding:4px 8px; font-size:0.7rem; margin-top:2px;">Send</button>
            </div>
          `:``}).join(``),i.style.display=`flex`):i.style.display=`none`}document.getElementById(`share-modal`).classList.remove(`hidden`)},sendToFriend(e,t){let n=Storage.getUser(),r=Storage.getSpills().find(e=>e.id===this.currentSpillId);if(!r)return;let i=Storage.getUserById(e);i&&(i.notifications||=[],i.notifications.push({id:Utils.uid(),type:`share`,spillId:r.id,spillTitle:r.title,actorId:n.id,actorName:n.alias,read:!1,timeAgo:`Just now`,timestamp:Date.now()}),Storage.saveUserById(i),Utils.toast(`📤 Sent to ${t}!`,`success`))},copyShareText(){let e=Storage.getSpills().find(e=>e.id===this.currentSpillId);if(!e)return;let t=Utils.getCollege(e.collegeId),n=`${window.location.origin}${window.location.pathname}?spill=${e.id}`,r=`☕ Tea Spill\n\n"${e.title}"\n\n${e.body.slice(0,200)}...\n\n— ${e.alias||`Tea User`} | ${t?t.name:`Unknown`}\n\n🔥 ${Utils.formatNumber(Utils.totalReactions(e.reactions))} reactions on Tea Spill\n\nRead it here: ${n}`;navigator.clipboard.writeText(r).then(()=>{Utils.toast(`📋 Copied to clipboard!`,`success`)}).catch(()=>{Utils.toast(`📋 Could not copy — try manually`,`error`)})},closeShare(){document.getElementById(`share-modal`).classList.add(`hidden`)}}})),me,he=t((()=>{U(),me={render(e){let t=document.getElementById(`page-explore`),n=Storage.getSpills(),r=Storage.getColleges(),i=Utils.sortSpills(n,`hot`).slice(0,5),a={};n.forEach(e=>{e.collegeId&&(a[e.collegeId]||(a[e.collegeId]={count:0,reactions:0}),a[e.collegeId].count++,a[e.collegeId].reactions+=Utils.totalReactions(e.reactions))});let o=Object.entries(a).map(([e,t])=>({college:Utils.getCollege(e),...t})).filter(e=>e.college).sort((e,t)=>t.reactions-e.reactions).slice(0,5),s=n.reduce((e,t)=>e+Utils.totalReactions(t.reactions),0),c=n.reduce((e,t)=>e+(t.comments?.length||0),0);t.innerHTML=`
      <div class="section-header">
        <div>
          <h1 class="section-title">🔍 Explore</h1>
          <p class="section-subtitle">Discover tea by category, trending topics, and more</p>
        </div>
      </div>

      <div class="search-bar">
        <input type="search" id="explore-search" placeholder="Search for tea..." value="${e?Utils.escapeHtml(e):``}" />
      </div>


      <!-- Weekly Stats Banner -->
      <div class="daily-challenge" style="margin-bottom:var(--space-2xl);background:linear-gradient(135deg,#7c3aed,#4c1d95)">
        <div class="daily-challenge-label">📊 Platform Stats</div>
        <div style="display:flex;gap:var(--space-2xl);flex-wrap:wrap;margin-top:var(--space-sm)">
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${n.length}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Total Spills</div>
          </div>
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${Utils.formatNumber(s)}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Reactions</div>
          </div>
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${c}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Comments</div>
          </div>
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${r.length}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Colleges</div>
          </div>
        </div>
      </div>

      <!-- Categories -->
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">📂 Categories</h2>
      <div class="explore-categories" id="explore-categories">
        ${x.map(e=>`
          <div class="explore-cat-card" data-category="${e.id}">
            <span class="explore-cat-emoji">${e.emoji}</span>
            <div class="explore-cat-name">${e.name}</div>
            <div class="explore-cat-count">${Utils.categoryCount(n,e.id)} spills</div>
          </div>
        `).join(``)}
      </div>

      <!-- Trending -->
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">📈 Trending Now</h2>
      <div class="trending-list" id="explore-trending">
        ${i.map((e,t)=>{let n=Utils.getCollege(e.collegeId),r=Utils.getCategory(e.category);return`
            <div class="trending-item" data-spill="${e.id}">
              <div class="trending-rank">${t===0?`🥇`:t===1?`🥈`:t===2?`🥉`:t+1}</div>
              <div class="trending-info">
                <div class="trending-title">${Utils.escapeHtml(e.title)}</div>
                <div class="trending-meta">${r?r.emoji+` `+r.name:``} · ${n?n.name:``} · ${Utils.formatNumber(Utils.totalReactions(e.reactions))} reactions</div>
              </div>
            </div>
          `}).join(``)}
      </div>

      <!-- College Leaderboard -->
      ${o.length>0?`
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg);margin-top:var(--space-3xl)">🏆 College Leaderboard</h2>
      <div class="leaderboard-list">
        ${o.map((e,t)=>`
          <div class="leaderboard-item" data-college="${e.college.id}" style="cursor:pointer">
            <div class="lb-rank">${t===0?`👑`:t+1}</div>
            <div class="lb-college">
              <div class="lb-college-name">${e.college.icon} ${Utils.escapeHtml(e.college.name)}</div>
              <div class="lb-college-city">${Utils.escapeHtml(e.college.city)}, ${Utils.escapeHtml(e.college.state)}</div>
            </div>
            <div class="lb-spills">${e.count} 🍵 · ${Utils.formatNumber(e.reactions)} 🔥</div>
          </div>
        `).join(``)}
      </div>
      `:``}

      <!-- Search Results (hidden by default) -->
      <div id="explore-search-results" class="hidden" style="margin-top:var(--space-2xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🔍 Search Results</h2>
        <div class="feed-list" id="search-results-list"></div>
      </div>
    `,this._bindEvents(n)},_bindEvents(e){document.querySelectorAll(`#explore-categories .explore-cat-card`).forEach(e=>{e.addEventListener(`click`,()=>{Feed.currentCategory=e.dataset.category,Feed.render(),App.navigate(`feed`),setTimeout(()=>{document.querySelectorAll(`#feed-category-filter .feed-tab`).forEach(t=>{t.classList.toggle(`active`,t.dataset.category===e.dataset.category)})},50)})}),document.querySelectorAll(`#explore-trending .trending-item`).forEach(e=>{e.addEventListener(`click`,()=>{App.navigate(`reader`,e.dataset.spill)})});let t=document.getElementById(`explore-search`),n=null;t.addEventListener(`input`,()=>{clearTimeout(n),n=setTimeout(async()=>{let n=t.value.toLowerCase().trim(),r=document.getElementById(`explore-search-results`),i=document.getElementById(`search-results-list`);if(n.length<2){r.classList.add(`hidden`);return}let a=e.filter(e=>(e.title||``).toLowerCase().includes(n)||(e.body||``).toLowerCase().includes(n)||(e.alias||``).toLowerCase().includes(n)).slice(0,10),o=[];if(window.API&&API.isLive){o=await API.searchUsers(n);let e=await API.getCurrentUserId();o=o.filter(t=>t.id!==e)}else o=Storage.getAllUsers().filter(e=>e.alias&&e.alias.toLowerCase().includes(n)&&e.id!==Storage.getUser().id).slice(0,5);r.classList.remove(`hidden`);let s=``;o.length>0&&(s+=`<h3 class="section-title" style="font-size:var(--font-size-md);margin-bottom:var(--space-md)">👥 People</h3>`,s+=`<div style="display:flex; flex-direction:column; gap:var(--space-sm); margin-bottom:var(--space-lg)">`,o.forEach(e=>{s+=`
              <div onclick="App.navigate('profile', '${e.id}')" style="display:flex; align-items:center; gap:var(--space-md); padding:var(--space-sm); background:var(--bg-card); border-radius:12px; cursor:pointer">
                <div class="avatar-small">${e.aliasEmoji||`👻`}</div>
                <div>
                  <div style="font-weight:600">${Utils.escapeHtml(e.alias)}</div>
                  <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">${Utils.escapeHtml(e.collegeName||`Unknown College`)}</div>
                </div>
              </div>
            `}),s+=`</div>`),a.length>0&&(s+=`<h3 class="section-title" style="font-size:var(--font-size-md);margin-bottom:var(--space-md)">☕ Spills</h3>`,s+=a.map(e=>Feed._spillCard(e)).join(``)),i.innerHTML=s||`<div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-title">No results for "${Utils.escapeHtml(n)}"</div></div>`},300)}),initialQuery&&t.dispatchEvent(new Event(`input`))}}})),Y,ge=t((()=>{Y={current:`dark`,init(){let e=localStorage.getItem(`teaspill_theme`);e?this.current=e:window.matchMedia&&window.matchMedia(`(prefers-color-scheme: light)`).matches&&(this.current=`light`),this.applyTheme(this.current),document.addEventListener(`DOMContentLoaded`,()=>{this.bindToggles(),this.updateUIIcons()})},applyTheme(e){e===`light`?document.documentElement.classList.add(`light-theme`):document.documentElement.classList.remove(`light-theme`),this.current=e},toggle(){let e=this.current===`dark`?`light`:`dark`;this.applyTheme(e),localStorage.setItem(`teaspill_theme`,e),this.updateUIIcons()},bindToggles(){document.body.addEventListener(`click`,e=>{e.target.closest(`[data-action="toggle-theme"]`)&&(e.preventDefault(),this.toggle())})},updateUIIcons(){document.querySelectorAll(`[data-action="toggle-theme"]`).forEach(e=>{this.current===`light`?e.innerHTML=e.innerHTML.replace(`☀️`,`🌙`).replace(`Light Mode`,`Dark Mode`):e.innerHTML=e.innerHTML.replace(`🌙`,`☀️`).replace(`Dark Mode`,`Light Mode`)})}},Y.init()})),_e,ve=t((()=>{_e={renderPages(){let e=document.getElementById(`page-pages`),t=Storage.getUser(),n=Storage.getPages();e.innerHTML=`
      <div class="pages-hero">
        <div class="pages-hero-emoji">📄</div>
        <h1 class="pages-hero-title">Pages</h1>
        <p class="pages-hero-desc">Follow curated pages for the hottest tea across topics and campuses</p>
      </div>

      <div class="search-bar">
        <input type="search" id="pages-search" placeholder="Search pages..." />
      </div>

      <div class="community-grid" id="pages-grid">
        ${n.map(e=>this._pageCard(e,t)).join(``)}
      </div>
    `,this._bindPageEvents(n)},_pageCard(e,t){let n=t.followedPages.includes(e.id);return`
      <div class="community-card" data-page-id="${e.id}">
        <div class="community-card-banner"></div>
        <div class="community-card-body">
          <div class="community-card-icon">${e.icon}</div>
          <div class="community-card-name">${Utils.escapeHtml(e.name)}</div>
          <div class="community-card-desc">${Utils.escapeHtml(e.desc)}</div>
          <div class="community-card-meta">
            <span>${Utils.formatNumber(e.followers)} followers</span>
            <button class="btn btn-sm ${n?`btn-primary`:`btn-ghost`}"
                    onclick="event.stopPropagation(); Pages.toggleFollow('${e.id}')">
              ${n?`✓ Following`:`+ Follow`}
            </button>
          </div>
        </div>
      </div>
    `},toggleFollow(e){if(window.App!==void 0&&App.requireVerified&&!App.requireVerified(`follow pages`))return;let t=Storage.getUser(),n=Storage.getPages(),r=n.find(t=>t.id===e);if(!r)return;let i=t.followedPages.indexOf(e);i>-1?(t.followedPages.splice(i,1),r.followers=Math.max(0,r.followers-1),Utils.toast(`📄 Unfollowed page`,`info`)):(t.followedPages.push(e),r.followers+=1,t.teaPoints+=2,Utils.toast(`📄 Following page!`,`success`)),Storage.saveUser(t),Storage.savePages(n),this.renderPages()},renderPageDetail(e){let t=Storage.getPages().find(t=>t.id===e);if(!t)return;let n=Storage.getSpills().filter(t=>t.pageId===e),r=Storage.getUser().followedPages.includes(e),i=document.getElementById(`page-pages`);i.innerHTML=`
      <div class="college-detail-header">
        <div class="college-detail-icon">${t.icon}</div>
        <h1 class="college-detail-name">${Utils.escapeHtml(t.name)}</h1>
        <p class="college-detail-location">${Utils.escapeHtml(t.desc)}</p>
        <div class="college-detail-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${Utils.formatNumber(t.followers)}</div>
            <div class="profile-stat-label">Followers</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${t.posts||n.length}</div>
            <div class="profile-stat-label">Posts</div>
          </div>
        </div>
        <div style="margin-top: var(--space-lg);">
          <button class="btn ${r?`btn-primary`:`btn-ghost`}"
                  onclick="Pages.toggleFollow('${t.id}'); Pages.renderPageDetail('${t.id}');">
            ${r?`✓ Following`:`+ Follow`}
          </button>
        </div>
      </div>

      <div class="feed-list">
        ${n.length>0?n.map(e=>Feed._spillCard(e)).join(``):`<div class="empty-state">
               <div class="empty-state-icon">📄</div>
               <div class="empty-state-title">No posts on this page yet</div>
               <div class="empty-state-text">Spills tagged to this page will appear here.</div>
             </div>`}
      </div>

      <button class="reader-back" onclick="Pages.renderPages()" style="margin-top:var(--space-2xl)">
        ← Back to all pages
      </button>
    `},_bindPageEvents(e){let t=document.getElementById(`pages-search`);t&&t.addEventListener(`input`,()=>{let n=t.value.toLowerCase().trim(),r=Storage.getUser(),i=n?e.filter(e=>e.name.toLowerCase().includes(n)||e.desc.toLowerCase().includes(n)):e;document.getElementById(`pages-grid`).innerHTML=i.map(e=>this._pageCard(e,r)).join(``)})},renderGroups(){let e=document.getElementById(`page-groups`),t=Storage.getUser(),n=Storage.getGroups();e.innerHTML=`
      <div class="pages-hero">
        <div class="pages-hero-emoji">👥</div>
        <h1 class="pages-hero-title">Groups</h1>
        <p class="pages-hero-desc">Join private and public groups to spill tea with your tribe</p>
      </div>

      <div class="search-bar">
        <input type="search" id="groups-search" placeholder="Search groups..." />
      </div>

      <div class="community-grid" id="groups-grid">
        ${n.map(e=>this._groupCard(e,t)).join(``)}
      </div>
    `,this._bindGroupEvents(n)},_groupCard(e,t){let n=t.joinedGroups.includes(e.id),r=e.type===`public`?`group-type-public`:e.type===`private`?`group-type-private`:`group-type-secret`,i=e.type.charAt(0).toUpperCase()+e.type.slice(1),a=e.type===`secret`?`linear-gradient(135deg, #1a1a2e, #16213e)`:e.type===`private`?`linear-gradient(135deg, #f59e0b, #d97706)`:`var(--gradient-primary)`;return`
      <div class="community-card" data-group-id="${e.id}" onclick="Pages.renderGroupDetail('${e.id}')">
        <div class="community-card-banner" style="background:${a}"></div>
        <div class="community-card-body">
          <div class="community-card-icon">${e.icon}</div>
          <div class="community-card-name">${Utils.escapeHtml(e.name)}</div>
          <div class="community-card-desc">${Utils.escapeHtml(e.desc)}</div>
          <div class="community-card-meta">
            <span class="group-type ${r}">${e.type===`secret`?`🔒`:e.type===`private`?`🔐`:`🌐`} ${i}</span>
            <button class="btn btn-sm ${n?`btn-primary`:`btn-ghost`}"
                    onclick="event.stopPropagation(); Pages.toggleJoinGroup('${e.id}')">
              ${n?`✓ Joined`:`+ Join`}
            </button>
          </div>
          <div style="font-size:var(--font-size-xs);color:var(--text-muted);margin-top:var(--space-sm)">
            ${Utils.formatNumber(e.members)} members
          </div>
        </div>
      </div>
    `},toggleJoinGroup(e){if(window.App!==void 0&&App.requireVerified&&!App.requireVerified(`join groups`))return;let t=Storage.getUser(),n=Storage.getGroups(),r=n.find(t=>t.id===e);if(!r)return;let i=t.joinedGroups.indexOf(e);if(i>-1)t.joinedGroups.splice(i,1),r.members=Math.max(0,r.members-1),Utils.toast(`👥 Left group`,`info`);else{if(r.type===`secret`){Utils.toast(`🔒 This group is invite-only`,`error`);return}t.joinedGroups.push(e),r.members+=1,t.teaPoints+=3,Utils.toast(`👥 Joined ${r.name}!`,`success`)}Storage.saveUser(t),Storage.saveGroups(n),this.renderGroups()},renderGroupDetail(e){let t=Storage.getGroups().find(t=>t.id===e);if(!t)return;let n=Storage.getUser().joinedGroups.includes(e),r=Storage.getSpills().filter(t=>t.groupId===e),i=t.messages||[],a=document.getElementById(`page-groups`);a.innerHTML=`
      <button class="reader-back" onclick="Pages.renderGroups()">← Back to groups</button>

      <div class="college-detail-header">
        <div class="college-detail-icon">${t.icon}</div>
        <h1 class="college-detail-name">${Utils.escapeHtml(t.name)}</h1>
        <p class="college-detail-location">${Utils.escapeHtml(t.desc)}</p>
        <div class="college-detail-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${Utils.formatNumber(t.members)}</div>
            <div class="profile-stat-label">Members</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${r.length}</div>
            <div class="profile-stat-label">Spills</div>
          </div>
        </div>
      </div>

      <!-- Group Chat -->
      <div style="margin-bottom:var(--space-2xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">💬 Group Chat</h2>
        ${n?`
          <div class="group-chat-box" id="group-chat-box" style="background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:var(--space-lg);max-height:300px;overflow-y:auto;margin-bottom:var(--space-md)">
            ${i.length>0?i.map(e=>`
                <div class="comment" style="border-bottom:1px solid var(--border-subtle);padding-bottom:var(--space-md);margin-bottom:var(--space-md)">
                  <div class="comment-avatar">${e.emoji}</div>
                  <div class="comment-content">
                    <div class="comment-author">${Utils.escapeHtml(e.alias)}</div>
                    <div class="comment-time">${e.time}</div>
                    <div class="comment-body">${Utils.escapeHtml(e.body)}</div>
                  </div>
                </div>
              `).join(``):`<p style="color:var(--text-muted);text-align:center;padding:var(--space-xl)">No messages yet. Start the conversation! 💬</p>`}
          </div>
          <div class="comment-input-wrapper">
            <textarea id="group-chat-input" placeholder="Type a message..." rows="2"></textarea>
            <button class="btn btn-primary btn-sm" onclick="Pages.sendGroupMessage('${e}')" style="align-self:flex-end">Send</button>
          </div>
        `:`
          <div class="empty-state" style="padding:var(--space-xl)">
            <div class="empty-state-text">Join this group to access the chat</div>
            <button class="btn btn-primary" onclick="Pages.toggleJoinGroup('${e}');Pages.renderGroupDetail('${e}')" style="margin-top:var(--space-lg)">+ Join Group</button>
          </div>
        `}
      </div>

      <!-- Group Spills -->
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🍵 Group Spills</h2>
      <div class="feed-list" id="group-spills-list">
        ${r.length>0?r.map(e=>Feed._spillCard(e)).join(``):`<div class="empty-state">
               <div class="empty-state-icon">👥</div>
               <div class="empty-state-title">No spills in this group yet</div>
             </div>`}
      </div>
    `;let o=document.getElementById(`group-chat-box`);o&&(o.scrollTop=o.scrollHeight)},sendGroupMessage(e){if(window.App!==void 0&&App.requireVerified&&!App.requireVerified(`send group messages`))return;let t=document.getElementById(`group-chat-input`).value.trim();if(!t)return;let n=Storage.getGroups(),r=n.find(t=>t.id===e);if(!r)return;r.messages||=[];let i=Storage.getUser(),a=i.alias||`Tea User`,o=i.aliasEmoji||`👤`;r.messages.push({alias:a,emoji:o,body:t,time:`Just now`}),Storage.saveGroups(n),i.teaPoints+=1,Storage.saveUser(i),this.renderGroupDetail(e),Utils.toast(`💬 Message sent!`,`success`)},_bindGroupEvents(e){let t=document.getElementById(`groups-search`);t&&t.addEventListener(`input`,()=>{let n=t.value.toLowerCase().trim(),r=Storage.getUser(),i=n?e.filter(e=>e.name.toLowerCase().includes(n)):e;document.getElementById(`groups-grid`).innerHTML=i.map(e=>this._groupCard(e,r)).join(``)})},renderChannels(){let e=document.getElementById(`page-channels`),t=Storage.getUser(),n=Storage.getChannels();e.innerHTML=`
      <div class="pages-hero">
        <div class="pages-hero-emoji">📢</div>
        <h1 class="pages-hero-title">Channels</h1>
        <p class="pages-hero-desc">Subscribe to broadcast channels for curated tea delivered to your feed</p>
      </div>

      <div class="community-grid" id="channels-grid">
        ${n.map(e=>this._channelCard(e,t)).join(``)}
      </div>
    `,this._bindChannelEvents(n)},_channelCard(e,t){let n=t.subscribedChannels.includes(e.id);return`
      <div class="community-card" data-channel-id="${e.id}" onclick="Pages.renderChannelDetail('${e.id}')">
        <div class="community-card-banner" style="background:linear-gradient(135deg,#7c3aed,#6d28d9)"></div>
        <div class="community-card-body">
          <div class="community-card-icon">${e.icon}</div>
          <div class="community-card-name">${Utils.escapeHtml(e.name)}</div>
          <div class="community-card-desc">${Utils.escapeHtml(e.desc)}</div>
          <div class="community-card-meta">
            <div class="channel-subscribers">
              <span class="subscriber-dot"></span>
              <span>${Utils.formatNumber(e.subscribers)} subscribers</span>
            </div>
            <button class="btn btn-sm ${n?`btn-primary`:`btn-ghost`}"
                    onclick="event.stopPropagation(); Pages.toggleSubscribe('${e.id}')">
              ${n?`🔔 Subscribed`:`+ Subscribe`}
            </button>
          </div>
        </div>
      </div>
    `},toggleSubscribe(e){if(window.App!==void 0&&App.requireVerified&&!App.requireVerified(`subscribe to channels`))return;let t=Storage.getUser(),n=Storage.getChannels(),r=n.find(t=>t.id===e);if(!r)return;let i=t.subscribedChannels.indexOf(e);i>-1?(t.subscribedChannels.splice(i,1),r.subscribers=Math.max(0,r.subscribers-1),Utils.toast(`📢 Unsubscribed`,`info`)):(t.subscribedChannels.push(e),r.subscribers+=1,t.teaPoints+=2,Utils.toast(`🔔 Subscribed!`,`success`)),Storage.saveUser(t),Storage.saveChannels(n),this.renderChannels()},renderChannelDetail(e){let t=Storage.getChannels().find(t=>t.id===e);if(!t)return;let n=Storage.getUser().subscribedChannels.includes(e),r=t.broadcasts||[],i=document.getElementById(`page-channels`);i.innerHTML=`
      <button class="reader-back" onclick="Pages.renderChannels()">← Back to channels</button>

      <div class="college-detail-header">
        <div class="college-detail-icon">${t.icon}</div>
        <h1 class="college-detail-name">${Utils.escapeHtml(t.name)}</h1>
        <p class="college-detail-location">${Utils.escapeHtml(t.desc)}</p>
        <div class="college-detail-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${Utils.formatNumber(t.subscribers)}</div>
            <div class="profile-stat-label">Subscribers</div>
          </div>
        </div>
        <div style="margin-top:var(--space-lg)">
          <button class="btn ${n?`btn-primary`:`btn-ghost`}"
                  onclick="Pages.toggleSubscribe('${t.id}');Pages.renderChannelDetail('${t.id}')">
            ${n?`🔔 Subscribed`:`+ Subscribe`}
          </button>
        </div>
      </div>

      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">📢 Broadcasts</h2>
      <div class="feed-list">
        ${r.length>0?r.map(e=>`
            <div class="spill-card">
              <div class="spill-card-header">
                <div class="spill-meta">
                  <div class="spill-avatar">${t.icon}</div>
                  <div>
                    <div class="spill-author">${Utils.escapeHtml(t.name)}</div>
                    <div class="spill-time">${e.time}</div>
                  </div>
                </div>
              </div>
              <h3 class="spill-card-title">${Utils.escapeHtml(e.title)}</h3>
              <p class="spill-card-body">${Utils.escapeHtml(e.body)}</p>
            </div>
          `).join(``):`<div class="empty-state">
               <div class="empty-state-icon">📢</div>
               <div class="empty-state-title">No broadcasts yet</div>
               <div class="empty-state-text">New broadcasts from this channel will appear here.</div>
             </div>`}
      </div>
    `},_bindChannelEvents(e){}}})),ye,be=t((()=>{ye={async render(e){let t=document.getElementById(`page-profile`);if(!t)return;let n=Storage.getUser(),r=!e||e===n.id,i=r?n:Storage.getUserById(e);if(!i){t.innerHTML=`<div class="empty-state">User not found.</div>`;return}let a=Storage.getSpills(),o=null,s=null;if(window.API&&API.isLive){if(r&&typeof API.getMyProfile==`function`)try{if(o=await API.getMyProfile(),o){let e={...i};o.username&&(e.alias=o.username),typeof o.tea_points==`number`&&(e.teaPoints=o.tea_points),o.college_name&&(e.collegeName=o.college_name),o.department&&(e.department=o.department),o.section&&(e.section=o.section),!e.joined&&o.created_at&&(e.joined=o.created_at),i=e,Storage.saveUser(i,!0)}}catch(e){console.warn(`[Profile] Failed to load live profile data:`,e)}else if(!r&&typeof API.searchUsers==`function`)try{let t=await API.getFriendships(),n=await API.getCurrentUserId(),r=t.find(t=>t.requester_id===e||t.addressee_id===e);r&&(r.status===`accepted`?s=`friends`:r.status===`pending`&&(s=r.requester_id===n?`pending_sent`:`pending_received`))}catch(e){console.warn(`[Profile] Failed to load live friendships:`,e)}}let c=o?.created_at||i.joined||new Date().toISOString(),l=new Date(c).toLocaleDateString(`en-IN`,{month:`short`,year:`numeric`}),u=String(o?.verification_status||typeof App<`u`&&App.verificationStatus||`unverified`).toLowerCase(),d=u.charAt(0).toUpperCase()+u.slice(1),f=o?.is_admin?`Admin`:`User`,p=o?.college_name||i.collegeName||`Not submitted`,m=o?.department||i.department||`Not submitted`,h=o?.section||i.section||`Not submitted`,g=o?.real_name||`Not submitted`,_=o?.dob?new Date(o.dob).toLocaleDateString(`en-IN`):`Not submitted`,ee=o?.id_url?`Uploaded`:`Not uploaded`,te=u===`verified`?`badge-emerald`:u===`pending`?`badge-amber`:`badge-rose`;i.mySpillIds=i.mySpillIds||[];let v=a.filter(e=>i.mySpillIds.includes(e.id)),ne=v.reduce((e,t)=>e+Utils.totalReactions(t.reactions),0);i.badges=i.badges||[],this._updateBadges(i,v);let y=[{id:`first_visit`,label:`👀 First Visit`,class:`badge-purple`,desc:`Joined Tea Spill`},{id:`first_spill`,label:`🍵 First Spill`,class:`badge-amber`,desc:`Posted your first spill`},{id:`hot_spiller`,label:`🔥 Hot Spiller`,class:`badge-amber`,desc:`Got 10+ trending spills`},{id:`ghost_mode`,label:`👻 Ghost Mode`,class:`badge-purple`,desc:`Posted 20+ anonymous spills`},{id:`tea_master`,label:`🏆 Tea Master`,class:`badge-amber`,desc:`Earned 100+ tea points`},{id:`social`,label:`🤝 Social Butterfly`,class:`badge-emerald`,desc:`Joined 3+ groups`},{id:`commenter`,label:`💬 Commentator`,class:`badge-emerald`,desc:`Posted 10+ comments`},{id:`streak_3`,label:`⚡ 3-Day Streak`,class:`badge-amber`,desc:`Visited 3 days in a row`}],b=y.filter(e=>i.badges.includes(e.id)),x=y.filter(e=>!i.badges.includes(e.id)),S=window.API&&API.isLive,C=``;S&&s!==null?s===`friends`?C=`<button class="btn btn-secondary" style="border-radius: 20px;" onclick="Storage.removeFriend('${n.id}', '${e}'); Profile.render('${e}')">👥 Friends</button>
                    <button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="App.navigate('chat-thread', '${e}')">💬 Message</button>`:s===`pending_sent`?C=`<button class="btn btn-secondary" style="border-radius: 20px;">⏳ Request Sent</button>`:s===`pending_received`&&(C=`<button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="Storage.acceptFriendRequest('${e}', '${n.id}'); Profile.render('${e}')">Accept Request</button>`):n.friends&&n.friends.includes(e)?C=`<button class="btn btn-secondary" style="border-radius: 20px;" onclick="Storage.removeFriend('${n.id}', '${e}'); Profile.render('${e}')">👥 Friends</button>
                    <button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="App.navigate('chat-thread', '${e}')">💬 Message</button>`:n.friendRequestsSent&&n.friendRequestsSent.includes(e)?C=`<button class="btn btn-secondary" style="border-radius: 20px;">⏳ Request Sent</button>`:n.friendRequestsReceived&&n.friendRequestsReceived.includes(e)&&(C=`<button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="Storage.acceptFriendRequest('${e}', '${n.id}'); Profile.render('${e}')">Accept Request</button>`),C||=`<button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="Storage.sendFriendRequest('${n.id}', '${e}'); setTimeout(()=>Profile.render('${e}'), 500)">➕ Add Friend</button>`,t.innerHTML=`
      <div class="profile-header-section">
        <div class="profile-avatar-large">${i.aliasEmoji}</div>
        <h1 class="profile-display-name">${Utils.escapeHtml(i.alias)}</h1>
        <p class="profile-college-info">
          Campus Tea Spiller · Joined ${l}
        </p>

        <div class="profile-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${i.teaPoints}</div>
            <div class="profile-stat-label">🍵 Tea Points</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${i.spills||v.length}</div>
            <div class="profile-stat-label">Spills</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${i.friends?i.friends.length:0}</div>
            <div class="profile-stat-label">Friends</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${ne}</div>
            <div class="profile-stat-label">Received</div>
          </div>
        </div>

        ${r?``:`
          <div style="margin-top:var(--space-lg); display:flex; justify-content:center; gap:var(--space-sm);">
            ${C}
            <button class="btn btn-secondary" style="border-radius: 20px; color: var(--rose);" onclick="Profile.blockUser('${e}')">🚫 Block</button>
          </div>
        `}
      </div>

      <div class="profile-details-card">
        <h2 class="section-title profile-details-title">🪪 Profile Details</h2>
        <div class="profile-details-grid">
          <div class="profile-detail-item">
            <span class="profile-detail-label">Account Role</span>
            <span class="profile-detail-value">${Utils.escapeHtml(f)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Verification</span>
            <span class="badge ${te}">${Utils.escapeHtml(d)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Real Name</span>
            <span class="profile-detail-value">${Utils.escapeHtml(g)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">College</span>
            <span class="profile-detail-value">${Utils.escapeHtml(p)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Department</span>
            <span class="profile-detail-value">${Utils.escapeHtml(m)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Section / Year</span>
            <span class="profile-detail-value">${Utils.escapeHtml(h)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Date of Birth</span>
            <span class="profile-detail-value">${Utils.escapeHtml(_)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">ID Document</span>
            <span class="profile-detail-value">${Utils.escapeHtml(ee)}</span>
          </div>
        </div>
      </div>

      <!-- Badges -->
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🏅 Badges (${b.length}/${y.length})</h2>
        ${b.length>0?`
          <div class="profile-badges" style="justify-content:flex-start;flex-wrap:wrap;gap:var(--space-sm)">
            ${b.map(e=>`
              <span class="badge ${e.class}" title="${e.desc}">${e.label}</span>
            `).join(``)}
          </div>
        `:``}
        ${x.length>0?`
          <div class="profile-badges" style="justify-content:flex-start;flex-wrap:wrap;gap:var(--space-sm);margin-top:var(--space-md)">
            ${x.map(e=>`
              <span class="badge" style="opacity:0.35" title="${e.desc}">🔒 ${e.label.split(` `).slice(1).join(` `)}</span>
            `).join(``)}
          </div>
        `:``}
      </div>

      <!-- My Spills -->
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">☕ My Spills (${v.length})</h2>
        <div class="feed-list" id="my-spills-list">
          ${v.length>0?v.reverse().map(e=>Feed._spillCard(e,{isOwner:!0})).join(``):`<div class="empty-state">
                 <div class="empty-state-icon">👻</div>
                 <div class="empty-state-title">You're a ghost...</div>
                 <div class="empty-state-text">You haven't posted any anonymous tea yet.</div>
               </div>`}
        </div>
      </div>

      <!-- Weekly Leaderboard -->
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🏆 Tea Awards</h2>
        ${this._renderAwards(a)}
      </div>

      ${r?`
      <!-- Saved Spills -->
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🔖 Saved Spills (${i.savedSpills?.length||0})</h2>
        <div class="feed-list" id="saved-spills-list">
          ${i.savedSpills&&i.savedSpills.length>0?i.savedSpills.map(e=>{let t=a.find(t=>t.id===e);return t?Feed._spillCard(t):``}).join(``):`<div class="empty-state">
                 <div class="empty-state-icon">📌</div>
                 <div class="empty-state-title">No saved spills yet</div>
                 <div class="empty-state-text">Save interesting tea from the reader view!</div>
               </div>`}
        </div>
      </div>

      <!-- Settings -->
      <div style="padding-top:var(--space-2xl);border-top:1px solid var(--border-subtle)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">⚙️ Settings</h2>
        <div style="display:flex;flex-direction:column;gap:var(--space-md)">
          <button class="btn btn-ghost" onclick="API.signOut()" style="color:var(--text-secondary); border: 1px solid var(--border-default);">🚪 Sign Out</button>
          <button class="btn btn-ghost" onclick="Profile.clearData()" style="color:var(--rose)">🗑️ Clear All Data</button>
        </div>
      </div>
      `:``}
    `,document.querySelectorAll(`#saved-spills-list .spill-card`).forEach(e=>{e.addEventListener(`click`,()=>App.navigate(`reader`,e.dataset.spillId))})},_updateBadges(e,t){let n=!1,r=t=>{e.badges.includes(t)||(e.badges.push(t),n=!0)};e.spills>=1&&r(`first_spill`),e.teaPoints>=100&&r(`tea_master`),e.spills>=20&&r(`ghost_mode`),(e.joinedGroups?.length||0)>=3&&r(`social`),t.some(e=>Utils.totalReactions(e.reactions)>=500)&&r(`hot_spiller`),n&&Storage.saveUser(e)},_renderAwards(e){let t=[...e].sort((e,t)=>Utils.totalReactions(t.reactions)-Utils.totalReactions(e.reactions))[0],n={};e.forEach(e=>{n[e.category]=(n[e.category]||0)+1});let r=Object.entries(n).sort((e,t)=>t[1]-e[1])[0];return`
      <div class="trending-list">
        ${t?`
        <div class="trending-item" style="cursor:pointer" onclick="App.navigate('reader','${t.id}')">
          <div class="trending-rank">🏆</div>
          <div class="trending-info">
            <div class="trending-title">Spill of the Month</div>
            <div class="trending-meta">"${Utils.escapeHtml(t.title.slice(0,60))}..." · ${Utils.formatNumber(Utils.totalReactions(t.reactions))} reactions</div>
          </div>
        </div>
        `:``}
        ${r?`
        <div class="trending-item">
          <div class="trending-rank">📊</div>
          <div class="trending-info">
            <div class="trending-title">Hottest Category</div>
            <div class="trending-meta">${Utils.getCategory(r[0])?.emoji||``} ${Utils.getCategory(r[0])?.name||r[0]} — ${r[1]} spills</div>
          </div>
        </div>
        `:``}
        <div class="trending-item">
          <div class="trending-rank">📈</div>
          <div class="trending-info">
            <div class="trending-title">Total Platform Activity</div>
            <div class="trending-meta">${e.length} spills · ${e.reduce((e,t)=>e+(t.comments?.length||0),0)} comments · ${e.reduce((e,t)=>e+Utils.totalReactions(t.reactions),0)} reactions</div>
          </div>
        </div>
      </div>
    `},rerollIdentity(){Utils.toast(`Identity reroll has been removed for a consistent profile experience.`,`info`)},clearData(){confirm(`Are you sure? This will delete ALL your spills, reactions, and profile data. You will be signed out.`)&&(localStorage.clear(),sessionStorage.clear(),Utils.toast(`🗑️ All data cleared! Signing out...`,`info`),setTimeout(()=>{window.API&&typeof API.signOut==`function`?API.signOut():window.location.replace(window.location.pathname||`app.html`)},600))},deleteSpill(e){if(!confirm(`Are you sure you want to delete this spill?`))return;let t=Storage.getSpills().filter(t=>t.id!==e);Storage.saveSpills(t);let n=Storage.getUser();n.mySpillIds&&(n.mySpillIds=n.mySpillIds.filter(t=>t!==e),Storage.saveUser(n))},blockUser(e){confirm(`Are you sure you want to block this user? You will not see their posts.`)&&(Storage.blockUser(e),Utils.toast(`User blocked.`,`success`),App.navigate(`feed`))}}})),xe,Se=t((()=>{xe={_tab:`pending`,_safe(e,t=`—`){return e==null||e===``?t:Utils.escapeHtml(String(e))},async _attachSignedIdUrls(e){if(!Array.isArray(e)||e.length===0)return[];let t=/^https?:\/\/[^/]*spill-wise\.netlify\.app\/verification_ids\/(.+)$/i;return await Promise.all(e.map(async e=>{let n=null;if(window.API&&typeof API.resolveVerificationUrl==`function`){if(n=await API.resolveVerificationUrl(e.id_url,3600),typeof n==`string`){let e=n.match(t);e&&e[1]&&(n=await API.resolveVerificationUrl(e[1],3600))}}else n=null;return typeof n==`string`&&t.test(n)&&(n=null),{...e,signed_id_url:n}}))},async render(){let e=document.getElementById(`page-admin`);e.innerHTML=`
      <div class="page-header" style="padding:var(--space-xl) var(--space-lg) var(--space-sm);">
        <h1 class="page-title">🛡️ Admin Portal</h1>
        <p class="page-subtitle">Manage users, verify IDs, and moderate content</p>
      </div>

      <!-- Tab Bar -->
      <div style="display:flex; gap:var(--space-sm); padding:0 var(--space-lg) var(--space-md); border-bottom:1px solid var(--border-subtle); margin-bottom:var(--space-lg);">
        <button id="admin-tab-pending" class="btn btn-primary btn-sm" onclick="Admin._switchTab('pending')">⏳ Pending Verification</button>
        <button id="admin-tab-all" class="btn btn-ghost btn-sm" onclick="Admin._switchTab('all')">👥 All Users</button>
        <button id="admin-tab-reports" class="btn btn-ghost btn-sm" onclick="Admin._switchTab('reports')">🚩 Reports</button>
      </div>

      <div id="admin-content" style="padding: 0 var(--space-lg) var(--space-xl);">
        <div style="text-align:center; padding: 40px; color:var(--text-tertiary);">
          Loading... ☕
        </div>
      </div>
    `,this.fetchPending()},_switchTab(e){this._tab=e,document.getElementById(`admin-tab-pending`).className=e===`pending`?`btn btn-primary btn-sm`:`btn btn-ghost btn-sm`,document.getElementById(`admin-tab-all`).className=e===`all`?`btn btn-primary btn-sm`:`btn btn-ghost btn-sm`,document.getElementById(`admin-tab-reports`).className=e===`reports`?`btn btn-primary btn-sm`:`btn btn-ghost btn-sm`,e===`pending`?this.fetchPending():e===`all`?this.fetchAll():this.fetchReports()},async fetchAll(){let e=document.getElementById(`admin-content`);if(e.innerHTML=`<div style="text-align:center;padding:40px;color:var(--text-tertiary);">Loading all users... ☕</div>`,!API.isLive||!API.client){e.innerHTML=`<div style="color:var(--rose);">Live database not connected.</div>`;return}try{let t=await API.getAdminUsers(`all`);if(!t||t.length===0){e.innerHTML=`<div style="text-align:center;padding:60px;color:var(--text-tertiary);">No users found.</div>`;return}let n={verified:{bg:`rgba(34,197,94,0.1)`,color:`#22c55e`,label:`✅ Verified`},pending:{bg:`rgba(251,191,36,0.1)`,color:`#fbbf24`,label:`⏳ Pending`},rejected:{bg:`rgba(244,63,94,0.1)`,color:`var(--rose)`,label:`⛔ Rejected`},banned:{bg:`rgba(239,68,68,0.15)`,color:`#ef4444`,label:`🚫 Banned`},unverified:{bg:`rgba(148,163,184,0.1)`,color:`var(--text-tertiary)`,label:`🔓 Unverified`}};e.innerHTML=`
        <table style="width:100%; border-collapse:collapse; font-size:var(--font-size-sm);">
          <thead>
            <tr style="border-bottom:2px solid var(--border-default); color:var(--text-tertiary); text-align:left;">
              <th style="padding:10px 12px;">User</th>
              <th style="padding:10px 12px;">College</th>
              <th style="padding:10px 12px;">Dept</th>
              <th style="padding:10px 12px;">Status</th>
              <th style="padding:10px 12px; text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${t.map(e=>{let t=n[e.verification_status]||n.unverified,r=this._safe(e.real_name||e.username||`—`),i=this._safe(e.username||``),a=this._safe(e.email||`Missing`),o=this._safe(e.college_name||`—`),s=this._safe(e.department||`—`),c=String(e.auth_id||``).replace(/'/g,`\\'`);return`
              <tr style="border-bottom:1px solid var(--border-subtle);">
                <td style="padding:10px 12px;">
                  <div style="font-weight:600; color:var(--text-primary);">${r}</div>
                  <div style="color:var(--text-tertiary); font-size:11px;">${i}</div>
                  <div style="color:var(--text-secondary); font-size:11px; font-weight:600; margin-top:4px;">📧 ${a}</div>
                </td>
                <td style="padding:10px 12px; color:var(--text-secondary);">${o}</td>
                <td style="padding:10px 12px; color:var(--text-tertiary);">${s}</td>
                <td style="padding:10px 12px;">
                  <span style="background:${t.bg}; color:${t.color}; padding:3px 10px; border-radius:99px; font-size:11px; font-weight:600;">${t.label}</span>
                </td>
                <td style="padding:10px 12px; text-align:right;">
                  <div style="display:flex; gap:6px; justify-content:flex-end; flex-wrap:wrap;">
                    ${e.verification_status===`verified`?``:`<button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:#22c55e; border-color:#22c55e;" onclick="Admin.approve('${c}')">✅ Approve</button>`}
                    ${e.verification_status===`rejected`?``:`<button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:var(--amber); border-color:var(--amber);" onclick="Admin.reject('${c}')">⛔ Reject</button>`}
                    ${e.verification_status===`banned`?``:`<button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:var(--rose); border-color:var(--rose);" onclick="Admin.banUser('${c}')">🚫 Ban</button>`}
                  </div>
                </td>
              </tr>`}).join(``)}
          </tbody>
        </table>
      `}catch(t){console.error(t),e.innerHTML=`<div style="color:var(--rose);">Error loading users.</div>`}},async fetchPending(){let e=document.getElementById(`admin-content`);if(!API.isLive||!API.client){e.innerHTML=`<div style="color:var(--rose);">Live database not connected.</div>`;return}try{let t=await API.getAdminUsers(`pending`),n=await this._attachSignedIdUrls(t);if(!n||n.length===0){e.innerHTML=`
          <div style="text-align:center; padding: 80px 20px;">
            <div style="font-size:3rem; opacity:0.5; margin-bottom:10px;">✨</div>
            <h3 style="color:var(--text-secondary);">Inbox Zero</h3>
            <p style="color:var(--text-tertiary);">No pending verifications to review.</p>
          </div>
        `;return}e.innerHTML=`
        <div class="admin-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: var(--space-lg);">
          ${n.map(e=>{let t=e.dob?new Date(e.dob):null,n=t&&!Number.isNaN(t.getTime()),r=n?Date.now()-t.getTime():0,i=n?Math.abs(new Date(r).getUTCFullYear()-1970):null,a=this._safe(e.real_name||`—`),o=this._safe(e.username||`—`),s=this._safe(e.email||`—`),c=this._safe(e.college_name||`—`),l=this._safe(e.department||`—`),u=this._safe(e.section||`—`),d=this._safe(e.dob||`—`),f=String(e.auth_id||``).replace(/'/g,`\\'`),p=String(e.signed_id_url||``).trim(),m=/^https?:\/\//i.test(p)&&!/^https?:\/\/[^/]*spill-wise\.netlify\.app\/verification_ids\//i.test(p),h=m?Utils.escapeHtml(p):``,g=this._safe(e.id_url||`—`);return`
            <div class="admin-card" style="background:var(--bg-card); border:1px solid var(--border-default); border-radius:var(--radius-lg); overflow:hidden;">
              <!-- ID Card Photo -->
              ${m?`
              <a href="${h}" target="_blank" rel="noopener noreferrer" title="Click to view full ID">
                <div style="height:180px; border-bottom:1px solid var(--border-subtle); position:relative; overflow:hidden; background:#111;">
                  <img src="${h}" alt="Student ID" style="width:100%; height:100%; object-fit:cover;" />
                  <span style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.6);color:#fff;font-size:11px;padding:3px 8px;border-radius:99px;">🔍 View Full ID</span>
                </div>
              </a>
              `:`
              <div style="height:180px; border-bottom:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:center; color:var(--text-tertiary); background:#111;">
                <div style="text-align:center; padding: 10px 14px; font-size:12px; line-height:1.4;">
                  <div style="margin-bottom:6px; color:var(--text-secondary);">No ID preview available</div>
                  <div style="word-break:break-all; color:var(--text-muted);">${g}</div>
                </div>
              </div>
              `}

              <!-- User Details -->
              <div style="padding:var(--space-md);">
                <table style="width:100%; border-collapse:collapse; font-size:var(--font-size-sm); margin-bottom:var(--space-md);">
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0; white-space:nowrap;">👤 Name</td>
                    <td style="color:var(--text-primary); font-weight:600;">${a}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">🏷️ Username</td>
                    <td style="color:var(--text-secondary);">${o}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">📧 Email</td>
                    <td style="color:var(--text-secondary); font-weight:600;">${s}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">🏫 College</td>
                    <td style="color:var(--text-primary); font-weight:600;">${c}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">📚 Dept</td>
                    <td style="color:var(--text-secondary);">${l}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">📅 Section</td>
                    <td style="color:var(--text-secondary);">${u}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">🎂 Age</td>
                    <td style="color:var(--text-secondary);">${i===null?`—`:i+` yrs`} (DOB: ${d})</td>
                  </tr>
                </table>

                <!-- Action Buttons -->
                <div style="display:flex; gap:var(--space-sm); flex-wrap:wrap;">
                  <button class="btn btn-primary" style="flex:1; min-width:100px;" onclick="Admin.approve('${f}')">✅ Approve</button>
                  <button class="btn btn-ghost" style="flex:1; min-width:100px; border-color:var(--amber); color:var(--amber);" onclick="Admin.reject('${f}')">⛔ Reject</button>
                  <button class="btn btn-ghost" style="width:100%; border-color:var(--rose); color:var(--rose); margin-top:var(--space-xs);" onclick="Admin.banUser('${f}')">🚫 Permanently Ban</button>
                </div>
              </div>
            </div>
            `}).join(``)}
        </div>
      `}catch(t){console.error(t),e.innerHTML=`<div style="color:var(--rose);">Error loading verifications. Are you sure you have Admin privileges?</div>`}},async fetchReports(){let e=document.getElementById(`admin-content`);if(e.innerHTML=`<div style="text-align:center;padding:40px;color:var(--text-tertiary);">Loading reports... ☕</div>`,!API.isLive||!API.client){e.innerHTML=`<div style="color:var(--rose);">Live database not connected.</div>`;return}try{let t=(await API.fetchReports()).filter(e=>!e.status||e.status===`open`);if(t.length===0){e.innerHTML=`
          <div style="text-align:center; padding: 80px 20px;">
            <div style="font-size:3rem; opacity:0.5; margin-bottom:10px;">✅</div>
            <h3 style="color:var(--text-secondary);">No open reports</h3>
            <p style="color:var(--text-tertiary);">The moderation queue is clear.</p>
          </div>
        `;return}e.innerHTML=`
        <table style="width:100%; border-collapse:collapse; font-size:var(--font-size-sm);">
          <thead>
            <tr style="border-bottom:2px solid var(--border-default); color:var(--text-tertiary); text-align:left;">
              <th style="padding:10px 12px;">Reported At</th>
              <th style="padding:10px 12px;">Reason</th>
              <th style="padding:10px 12px;">Spill</th>
              <th style="padding:10px 12px;">Reporter</th>
              <th style="padding:10px 12px; text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${t.map(e=>{let t=String(e.id||``).replace(/'/g,`\\'`),n=String(e.spill_id||``).replace(/'/g,`\\'`),r=this._safe(e.reason||`unspecified`),i=this._safe(e.auth_id||`unknown`),a=this._safe(e.spill_id||`unknown`);return`
                  <tr style="border-bottom:1px solid var(--border-subtle);">
                    <td style="padding:10px 12px; color:var(--text-secondary);">${this._safe(e.created_at?new Date(e.created_at).toLocaleString(`en-IN`):`Unknown`)}</td>
                    <td style="padding:10px 12px; color:var(--text-primary); font-weight:600;">${r}</td>
                    <td style="padding:10px 12px; color:var(--text-secondary);">${a}</td>
                    <td style="padding:10px 12px; color:var(--text-tertiary);">${i}</td>
                    <td style="padding:10px 12px; text-align:right;">
                      <div style="display:flex; gap:6px; justify-content:flex-end; flex-wrap:wrap;">
                        <button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:#22c55e; border-color:#22c55e;" onclick="Admin.resolveReport('${t}','resolved')">✅ Resolve</button>
                        <button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:var(--amber); border-color:var(--amber);" onclick="Admin.resolveReport('${t}','dismissed')">📝 Dismiss</button>
                        ${n?`<button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:var(--rose); border-color:var(--rose);" onclick="Admin.nukeSpill('${n}')">🗑️ Nuke Spill</button>`:``}
                      </div>
                    </td>
                  </tr>
                `}).join(``)}
          </tbody>
        </table>
      `}catch(t){console.error(t),e.innerHTML=`<div style="color:var(--rose);">Error loading reports.</div>`}},async resolveReport(e,t){if(e){if(!await API.resolveReport(e,t||`resolved`)){Utils.toast(`Failed to update report status.`,`error`);return}Utils.toast(`Report status updated.`,`success`),this._tab===`reports`&&this.fetchReports()}},async approve(e){if(confirm(`Approve this student?`))try{if(!await API.setUserVerificationStatus(e,`verified`))throw Error(`Unable to approve user.`);Utils.toast(`✅ Student approved!`,`success`),this.fetchPending()}catch(e){console.error(e),Utils.toast(`Failed to approve. Check permissions.`,`error`)}},async reject(e){if(confirm(`Reject this student? This is permanent.`))try{if(!await API.setUserVerificationStatus(e,`rejected`))throw Error(`Unable to reject user.`);Utils.toast(`🚫 Student rejected.`,`info`),this.fetchPending()}catch(e){console.error(e),Utils.toast(`Failed to reject. Check permissions.`,`error`)}},async nukeSpill(e){confirm(`🚨 NUKE THIS SPILL? This is permanent.`)&&(await API.deleteSpill(e)?(Utils.toast(`💥 Spill deleted from server.`,`success`),Storage.removeSpill(e),typeof Feed<`u`&&Feed.render(),window.App!==void 0&&App.currentPage===`reader`&&App.navigate(`feed`)):Utils.toast(`Failed to delete. Check permissions.`,`error`))},async nukeComment(e){confirm(`🚨 NUKE THIS COMMENT? This is permanent.`)&&(await API.deleteComment(e)?(Utils.toast(`💥 Comment deleted.`,`success`),typeof Reader<`u`&&Reader.currentSpillId&&Reader.render(Reader.currentSpillId)):Utils.toast(`Failed to delete comment.`,`error`))},async banUser(e){if(!e){Utils.toast(`Auth ID missing. Cannot ban.`,`error`);return}confirm(`🚨 PERMANENTLY BAN THIS AUTHOR?`)&&(await API.banUser(e)?Utils.toast(`🚫 Author has been banned.`,`success`):Utils.toast(`Failed to ban user.`,`error`))}}})),Ce,we,X,Z,Te=t((()=>{Ce=`modulepreload`,we=function(e){return`/`+e},X={},Z=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e=document.getElementsByTagName(`link`),i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}r=o(t.map(t=>{if(t=we(t,n),t in X)return;X[t]=!0;let r=t.endsWith(`.css`),i=r?`[rel="stylesheet"]`:``;if(n)for(let n=e.length-1;n>=0;n--){let i=e[n];if(i.href===t&&(!r||i.rel===`stylesheet`))return}else if(document.querySelector(`link[href="${t}"]${i}`))return;let o=document.createElement(`link`);if(o.rel=r?`stylesheet`:Ce,r||(o.as=`script`),o.crossOrigin=``,o.href=t,a&&o.setAttribute(`nonce`,a),document.head.appendChild(o),r)return new Promise((e,n)=>{o.addEventListener(`load`,e),o.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${t}`)))})}))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})}})),Q,Ee,De=t((()=>{U(),Te(),Q=[{id:`confession`,label:`💌 Confession`,title:`I need to confess something...`,body:`I've been holding this in for a while and I need to get it off my chest. Here goes...

[Your confession here]

Please don't judge me. 🥺`,category:`confession`},{id:`placement`,label:`💼 Placement Story`,title:`My placement interview experience at [Company Name]`,body:`Company: [Name]
Role: [Position]
Package: [CTC]

Round 1 (Online Test):
[Describe your experience]

Round 2 (Technical):
[What questions were asked?]

Round 3 (HR):
[How did it go?]

Result: [Selected/Rejected]

Tips for future candidates:
1. [Tip 1]
2. [Tip 2]
3. [Tip 3]`,category:`placement`},{id:`professor`,label:`👨‍🏫 Professor Legend`,title:`The legendary thing [Professor Name] did today`,body:`Subject: [Subject Name]
Professor: [Prof Name / Nickname]

So today in class, something absolutely legendary happened...

[Describe what happened]

This professor is honestly built different. If you haven't taken their class, you're missing out. 🫡`,category:`professor`},{id:`hostel`,label:`🏠 Hostel Story`,title:`Hostel [Block/Name] will never be the same after this`,body:`Hostel: [Block / Name]
Time: [When did this happen?]

Okay so this is what went down...

[Tell the story]

The warden still doesn't know about this. Or maybe they do. Who knows. 😂`,category:`hostel`},{id:`rant`,label:`😤 Rant`,title:`I can't take this anymore — [topic]`,body:`I need to vent about [topic]. I've been dealing with this for [duration] and I've reached my breaking point.

Here's the issue:
[Describe the problem]

What makes it worse:
[Additional frustrations]

All I'm asking for is:
[What you want to change]

Am I being unreasonable? Please tell me I'm not the only one feeling this way. 😤`,category:`rant`},{id:`crush`,label:`💘 Crush Story`,title:`Dear [Initial], you probably don't know this...`,body:`To the person in [Department/Section] who [description]...

I've been wanting to say this for a while:

[Your message]

I know this is anonymous but if you're reading this and you think it might be about you... it probably is. ❤️`,category:`crush`},{id:`review`,label:`⭐ College Review`,title:`Honest review of [College Name] after [X] years`,body:`College: [Name]
Course: [Your course]
Year: [Current year / Alumni]

📚 Academics: [X]/10
[Your thoughts]

🏠 Hostel Life: [X]/10
[Your thoughts]

🍛 Food: [X]/10
[Your thoughts]

💼 Placements: [X]/10
[Your thoughts]

🎉 Campus Life: [X]/10
[Your thoughts]

Overall: [X]/10

Would I choose this college again? [Yes/No and why]`,category:`wholesome`},{id:`exam`,label:`📝 Exam Tea`,title:`What just happened in the [Subject] exam...`,body:`Subject: [Name]
Type: [Mid-sem / End-sem / Quiz]
Difficulty: [Easy / Medium / Hard / Impossible]

[Describe what happened]

Expected marks: [Your estimate]
Actual effort put in: [Honest assessment]

Note to future batches: [Any advice?]

😭 or 🎉 — you decide.`,category:`exam`}],Ee={selectedCategory:null,_selectedMediaFiles:[],_previewObjectUrls:[],_isSubmitting:!1,init(){this._populateCategories(),this._populateGifs(),this._bindEvents()},_populateCategories(){let e=document.getElementById(`category-chips`);e&&(e.innerHTML=x.map(e=>`
      <div class="chip" data-category="${e.id}">${e.emoji} ${e.name}</div>
    `).join(``))},_populateGifs(){Z(()=>Promise.resolve().then(()=>(U(),a)).then(e=>{let t=document.querySelector(`#gif-picker-container > div:nth-child(2)`);t&&(t.innerHTML=e.REACTION_GIFS.map(e=>`
        <img src="${e}" class="mock-gif" style="height: 80px; border-radius: 4px; cursor: pointer;" onclick="Spill.selectGif('${e}')" />
      `).join(``))}),void 0)},_bindEvents(){let e=document.getElementById(`category-chips`);e&&e.addEventListener(`click`,e=>{let t=e.target.closest(`.chip`);t&&(document.querySelectorAll(`#category-chips .chip`).forEach(e=>e.classList.remove(`selected`)),t.classList.add(`selected`),this.selectedCategory=t.dataset.category)});let t=document.getElementById(`spill-title`);t&&t.addEventListener(`input`,e=>{let t=document.getElementById(`title-chars`);t&&(t.textContent=e.target.value.length)});let n=document.getElementById(`spill-image`);n&&n.addEventListener(`change`,()=>this._handleImageSelection(n.files));let r=document.getElementById(`spill-form`);r&&r.addEventListener(`submit`,e=>{e.preventDefault(),this._submit()});let i=document.getElementById(`spill-cancel`);i&&i.addEventListener(`click`,()=>this.close());let a=document.getElementById(`spill-modal-close`);a&&a.addEventListener(`click`,()=>this.close());let o=document.getElementById(`spill-modal`);o&&o.addEventListener(`click`,e=>{e.target===o&&this.close()});let s=document.getElementById(`btn-gif-picker`);s&&s.addEventListener(`click`,()=>{let e=document.getElementById(`gif-picker-container`);e&&e.classList.toggle(`hidden`)})},selectGif(e){let t=document.getElementById(`spill-gif-url`);t&&(t.value=e);let n=document.getElementById(`spill-gif-preview`);if(n){let t=n.querySelector(`img`);t&&(t.src=e),n.classList.remove(`hidden`)}},removeGif(){let e=document.getElementById(`spill-gif-url`);e&&(e.value=``);let t=document.getElementById(`spill-gif-preview`);if(t){let e=t.querySelector(`img`);e&&(e.src=``),t.classList.add(`hidden`)}},open(e){if(!(window.App!==void 0&&App.requireVerified&&!App.requireVerified(`post a spill`))){if(this.selectedCategory=null,this._selectedMediaFiles=[],document.querySelectorAll(`#category-chips .chip`).forEach(e=>e.classList.remove(`selected`)),document.getElementById(`spill-form`).reset(),document.getElementById(`title-chars`).textContent=`0`,this._clearImagePreview(),e){let t=Q.find(t=>t.id===e);t&&(document.getElementById(`spill-title`).value=t.title,document.getElementById(`spill-body`).value=t.body,document.getElementById(`title-chars`).textContent=t.title.length,this.selectedCategory=t.category,document.querySelectorAll(`#category-chips .chip`).forEach(e=>{e.classList.toggle(`selected`,e.dataset.category===t.category)}))}this._injectTemplatesBar(),document.getElementById(`spill-modal`).classList.remove(`hidden`),document.body.style.overflow=`hidden`}},_handleImageSelection(e){let t=e?Array.from(e).slice(0,3):[];if(!t.length){this._selectedMediaFiles=[],this._clearImagePreview();return}for(let e of t){if(!e.type||!e.type.startsWith(`image/`)){Utils.toast(`Please choose image files only.`,`error`),this._selectedMediaFiles=[];let e=document.getElementById(`spill-image`);e&&(e.value=``),this._clearImagePreview();return}if(e.size>5*1024*1024){Utils.toast(`Image too large (${e.name}). Max size is 5MB each.`,`error`),this._selectedMediaFiles=[];let t=document.getElementById(`spill-image`);t&&(t.value=``),this._clearImagePreview();return}}this._selectedMediaFiles=t,this._renderImagePreview(t)},_renderImagePreview(e){let t=document.getElementById(`spill-image-preview`);if(!t)return;this._previewObjectUrls.length&&(this._previewObjectUrls.forEach(e=>URL.revokeObjectURL(e)),this._previewObjectUrls=[]);let n=e.map(e=>({url:URL.createObjectURL(e),name:e.name,sizeKb:Math.round(e.size/1024)}));this._previewObjectUrls=n.map(e=>e.url),t.innerHTML=`
      <div class="spill-image-preview-grid">
        ${n.map(e=>`
              <div class="spill-image-preview-item">
                <img src="${e.url}" alt="Spill image preview" />
                <div class="spill-image-meta">${Utils.escapeHtml(e.name)} · ${e.sizeKb}KB</div>
              </div>
            `).join(``)}
      </div>
    `,t.classList.remove(`hidden`)},_clearImagePreview(){let e=document.getElementById(`spill-image-preview`);e&&(this._previewObjectUrls.length&&(this._previewObjectUrls.forEach(e=>URL.revokeObjectURL(e)),this._previewObjectUrls=[]),e.classList.add(`hidden`),e.innerHTML=``)},_injectTemplatesBar(){let e=document.getElementById(`templates-bar`);e&&e.remove();let t=document.getElementById(`spill-form`);if(!t)return;let n=document.createElement(`div`);n.id=`templates-bar`,n.style.cssText=`margin-bottom:var(--space-lg);overflow-x:auto;white-space:nowrap;padding-bottom:var(--space-sm)`,n.innerHTML=`
      <label style="display:block;font-size:var(--font-size-sm);font-weight:600;color:var(--text-secondary);margin-bottom:var(--space-sm)">📋 Templates</label>
      <div style="display:flex;gap:var(--space-sm);overflow-x:auto;padding-bottom:var(--space-sm)">
        ${Q.map(e=>`
          <button type="button" class="chip" onclick="Spill.applyTemplate('${e.id}')" style="flex-shrink:0">${e.label}</button>
        `).join(``)}
      </div>
    `,t.insertBefore(n,t.firstChild)},applyTemplate(e){let t=Q.find(t=>t.id===e);t&&(document.getElementById(`spill-title`).value=t.title,document.getElementById(`spill-body`).value=t.body,document.getElementById(`title-chars`).textContent=t.title.length,this.selectedCategory=t.category,document.querySelectorAll(`#category-chips .chip`).forEach(e=>{e.classList.toggle(`selected`,e.dataset.category===t.category)}),Utils.toast(`📋 Template applied: ${t.label}`,`success`))},close(){document.getElementById(`spill-modal`).classList.add(`hidden`),document.body.style.overflow=``},async _submit(){if(this._isSubmitting||window.App!==void 0&&App.requireVerified&&!App.requireVerified(`post a spill`))return;let e=document.getElementById(`spill-title`).value.trim(),t=document.getElementById(`spill-body`).value.trim(),n=document.getElementById(`spill-timer`).checked,r=this._selectedMediaFiles,i=document.querySelector(`#spill-form button[type="submit"]`),a=i?i.textContent:``;if(!e){Utils.toast(`✏️ Please add a title`,`error`),document.getElementById(`spill-title`).focus();return}if(e.length<10){Utils.toast(`✏️ Title too short (min 10 characters)`,`error`);return}if(!t){Utils.toast(`📝 Please write the tea body`,`error`),document.getElementById(`spill-body`).focus();return}if(t.length<20){Utils.toast(`📝 Body too short (min 20 characters)`,`error`);return}if(!this.selectedCategory){Utils.toast(`🏷️ Please select a category`,`error`);return}this._isSubmitting=!0,i&&(i.disabled=!0,i.textContent=`Posting...`);try{let i=[];if(r&&r.length)if(window.API&&API.isLive)for(let e of r){let t=await API.uploadSpillImage(e);if(!t){Utils.toast(`Image upload failed. Please try again.`,`error`);return}i.push(t)}else i=r.map(e=>URL.createObjectURL(e));let a=document.getElementById(`spill-gif-url`);a&&a.value&&i.push(a.value);let o=Storage.getUser(),s={id:Utils.uid(),userId:window.App&&App.session&&App.session.user?App.session.user.id:null,title:e,body:t,collegeId:o.collegeId||null,collegeName:o.collegeName||null,department:o.department||null,section:o.section||null,category:this.selectedCategory,alias:o.alias||`Tea User`,aliasEmoji:`👤`,mediaUrls:i,reactions:{sip:0,fire:0,shook:0,dead:0,cap:0},comments:[],timeAgo:`Just now`,selfDestruct:n,createdAt:Date.now()},c=await Storage.addSpill(s);if(!c||!c.ok){let e=String(c&&c.error?c.error:`Could not post right now.`);/row-level security|permission|violates/i.test(e)?Utils.toast(`Post blocked by server policy. Verify your account status first.`,`error`):/college profile details/i.test(e)?Utils.toast(`Complete your profile details before posting.`,`error`):Utils.toast(`Could not publish this spill: `+e,`error`);return}o.mySpillIds=o.mySpillIds||[],o.mySpillIds.push(s.id),o.spills+=1,o.teaPoints+=10,o.spills===1&&!o.badges.includes(`first_spill`)&&o.badges.push(`first_spill`),Storage.saveUser(o),this.close(),Utils.toast(`☕ Tea has been spilled!`,`success`),App._updateSidebarProfile(),document.getElementById(`page-feed`).classList.contains(`active`)&&Feed.render()}finally{this._isSubmitting=!1,i&&(i.disabled=!1,i.textContent=a)}}}})),$,Oe=t((()=>{$={render(){let e=document.getElementById(`page-colleges`),t=Storage.getColleges(),n=Storage.getSpills(),r=t.map(e=>({...e,spillCount:Utils.collegeSpillCount(n,e.id)})).filter(e=>e.spillCount>0).sort((e,t)=>t.spillCount-e.spillCount).slice(0,5);e.innerHTML=`
      <div class="section-header">
        <div>
          <h1 class="section-title">🏫 College Hub</h1>
          <p class="section-subtitle">${t.length} colleges across India</p>
        </div>
      </div>

      <div class="search-bar">
        <input type="search" id="college-search" placeholder="Search colleges by name, city, or state..." />
      </div>

      ${r.length>0?`
      <div class="leaderboard" style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🏆 Hottest Campuses</h2>
        <div class="leaderboard-list">
          ${r.map((e,t)=>`
            <div class="leaderboard-item" data-college="${e.id}" style="cursor:pointer">
              <div class="lb-rank">${t===0?`👑`:t+1}</div>
              <div class="lb-college">
                <div class="lb-college-name">${e.icon} ${Utils.escapeHtml(e.name)}</div>
                <div class="lb-college-city">${Utils.escapeHtml(e.city)}, ${Utils.escapeHtml(e.state)}</div>
              </div>
              <div class="lb-spills">${e.spillCount} 🍵</div>
            </div>
          `).join(``)}
        </div>
      </div>
      `:``}

      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">All Colleges</h2>
      <div class="college-grid" id="college-grid">
        ${t.slice(0,50).map(e=>this._collegeCard(e,n)).join(``)}
      </div>
      ${t.length>50?`<p style="text-align:center;color:var(--text-muted);margin-top:var(--space-xl);font-size:var(--font-size-sm)">Showing 50 of ${t.length} colleges. Use search to find more.</p>`:``}
    `,this._bindSearch(t,n),this._bindCards()},_collegeCard(e,t){let n=Utils.collegeSpillCount(t,e.id);return`
      <div class="college-card" data-college="${e.id}">
        <div class="college-card-icon">${e.icon}</div>
        <div class="college-card-name">${Utils.escapeHtml(e.name)}</div>
        <div class="college-card-location">${Utils.escapeHtml(e.city)}, ${Utils.escapeHtml(e.state)}</div>
        <div class="college-card-stats">
          <div><span class="stat-value">${n}</span> Spills</div>
          <div><span class="stat-value">${e.verified?`✅`:`⏳`}</span> ${e.verified?`Verified`:`Pending`}</div>
        </div>
      </div>
    `},_bindSearch(e,t){let n=document.getElementById(`college-search`);n&&n.addEventListener(`input`,Utils.debounce(()=>{let r=n.value.toLowerCase().trim(),i=r?e.filter(e=>e.name.toLowerCase().includes(r)||e.city.toLowerCase().includes(r)||e.state.toLowerCase().includes(r)):e.slice(0,50),a=document.getElementById(`college-grid`);i.length===0?a.innerHTML=`<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon">🔍</div><div class="empty-state-title">No colleges found</div><div class="empty-state-text">Try a different search term or add your college when creating a spill.</div></div>`:a.innerHTML=i.slice(0,50).map(e=>this._collegeCard(e,t)).join(``)},200))},renderDetail(e){let t=Utils.getCollege(e);if(!t)return;let n=Storage.getSpills(),r=Utils.filterByCollege(n,e),i=document.getElementById(`page-college-detail`),a=[...new Set(r.map(e=>e.department).filter(Boolean))],o=r.reduce((e,t)=>e+Utils.totalReactions(t.reactions),0);i.innerHTML=`
      <button class="reader-back" onclick="App.navigate('colleges')">← Back to colleges</button>

      <div class="college-detail-header">
        <div class="college-detail-icon">${t.icon}</div>
        <h1 class="college-detail-name">${Utils.escapeHtml(t.name)}</h1>
        <p class="college-detail-location">${Utils.escapeHtml(t.city)}, ${Utils.escapeHtml(t.state)}</p>
        <div class="college-detail-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${r.length}</div>
            <div class="profile-stat-label">Spills</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${a.length}</div>
            <div class="profile-stat-label">Departments</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${Utils.formatNumber(o)}</div>
            <div class="profile-stat-label">Reactions</div>
          </div>
        </div>
      </div>

      ${a.length>0?`
      <div class="dept-filter" id="dept-filter">
        <button class="feed-tab active" data-dept="all">All</button>
        ${a.map(e=>`<button class="feed-tab" data-dept="${e}">${e}</button>`).join(``)}
      </div>
      `:``}

      <div class="feed-list" id="college-spill-list">
        ${r.length>0?r.map(e=>Feed._spillCard(e)).join(``):`<div class="empty-state">
               <div class="empty-state-icon">🏫</div>
               <div class="empty-state-title">No tea from this campus yet</div>
               <div class="empty-state-text">Be the first to spill!</div>
             </div>`}
      </div>
    `,App._showPage(`college-detail`);let s=document.getElementById(`dept-filter`);s&&s.addEventListener(`click`,e=>{let t=e.target.closest(`.feed-tab`);if(!t)return;s.querySelectorAll(`.feed-tab`).forEach(e=>e.classList.remove(`active`)),t.classList.add(`active`);let n=t.dataset.dept,i=n===`all`?r:r.filter(e=>e.department===n);document.getElementById(`college-spill-list`).innerHTML=i.map(e=>Feed._spillCard(e)).join(``)})}}})),ke,Ae=t((()=>{ke={render(){let e=document.getElementById(`page-notifications`),t=Storage.getUser(),n=t.notifications||[];n=n.slice().sort((e,t)=>(t.timestamp||0)-(e.timestamp||0)),e.innerHTML=`
      <div class="section-header" style="margin-bottom:var(--space-xl);">
        <div>
          <h1 class="section-title">🔔 Activity</h1>
          <p class="section-subtitle">Catch up on the latest tea</p>
        </div>
      </div>

      ${t.friendRequestsReceived&&t.friendRequestsReceived.length>0?`
      <div style="margin-bottom: var(--space-xl)">
        <h3 class="section-title" style="font-size:var(--font-size-md);margin-bottom:var(--space-md)">🤝 Friend Requests</h3>
        <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
          ${t.friendRequestsReceived.map(e=>{let n=Storage.getUserById(e);return n?`
              <div style="display:flex; align-items:center; justify-content:space-between; padding:var(--space-md); background:var(--bg-card); border-radius:12px; border-left: 3px solid var(--primary)">
                <div style="display:flex; align-items:center; gap:var(--space-md); cursor:pointer" onclick="App.navigate('profile', '${n.id}')">
                  <div class="avatar-small">${n.aliasEmoji||`👻`}</div>
                  <div>
                    <div style="font-weight:600">${Utils.escapeHtml(n.alias)}</div>
                    <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">Wants to be friends</div>
                  </div>
                </div>
                <div style="display:flex; gap:var(--space-xs);">
                  <button class="btn btn-primary btn-sm" onclick="Storage.acceptFriendRequest('${e}', '${t.id}'); Notifications.render()">Accept</button>
                  <button class="btn btn-ghost" style="padding:0 var(--space-sm); color:var(--text-tertiary)" onclick="Storage.declineFriendRequest('${e}', '${t.id}'); Notifications.render()">✕</button>
                </div>
              </div>
            `:``}).join(``)}
        </div>
      </div>
      `:``}

      <div class="feed-list" id="notifications-list">
        ${n.length>0?n.map(e=>this._notificationCard(e)).join(``):`<div class="empty-state">
               <div class="empty-state-icon">📭</div>
               <div class="empty-state-title">No new activity</div>
               <div class="empty-state-text">When someone reacts or comments on your spills, it'll show up here.</div>
             </div>`}
      </div>
    `;let r=!1;t.notifications&&(t.notifications.forEach(e=>{e.read||(e.read=!0,r=!0)}),r&&Storage.saveUser(t))},_notificationCard(e){let t=!e.read,n=`🔔`,r=`interacted with your spill`,i=`"${Utils.escapeHtml((e.spillTitle||``).slice(0,50))}..."`,a=`App.navigate('reader', '${e.spillId}')`;return e.type===`like`?(n=`❤️`,r=`reacted to your spill`):e.type===`comment`?(n=`💬`,r=`commented on your spill`):e.type===`friend_request`?(n=`🤝`,r=`sent you a friend request`,i=`Check your friend requests above`,a=`App.navigate('notifications')`):e.type===`friend_accept`?(n=`🎉`,r=`accepted your friend request`,i=`You are now friends!`,a=`App.navigate('profile', '${e.actorId}')`):e.type===`share`&&(n=`📤`,r=`shared a spill with you`),`
      <div class="notification-card" onclick="${a}" style="cursor:pointer; display:flex; gap:var(--space-md); padding:var(--space-md); background:var(--bg-card); border-bottom:1px solid var(--border-subtle); border-left:${t?`3px solid var(--primary)`:`3px solid transparent`};">
        <div style="font-size:1.5rem; display:flex; align-items:center;">${n}</div>
        <div style="flex:1;">
          <div style="font-size:var(--font-size-sm); color:var(--text-primary);">
            <strong>${Utils.escapeHtml(e.actorName||`Someone`)}</strong> ${r}.
          </div>
          <div style="font-size:var(--font-size-xs); color:var(--text-muted); margin-top:2px;">
            ${i}
          </div>
          <div style="font-size:var(--font-size-xs); color:var(--text-tertiary); margin-top:4px;">
            ${e.timeAgo||`Just now`}
          </div>
        </div>
      </div>
    `},addNotification(e,t,n,r){let i=Storage.getUser();i.notifications||=[],!i.notifications.find(n=>n.type===e&&n.spillId===t&&n.actorName===r)&&(i.notifications.push({id:Utils.uid(),type:e,spillId:t,spillTitle:n,actorName:r,read:!1,timeAgo:`Just now`,timestamp:Date.now()}),i.notifications.length>50&&(i.notifications.sort((e,t)=>(t.timestamp||0)-(e.timestamp||0)),i.notifications.length=50),Storage.saveUser(i))}}})),je=n((()=>{Te(),window.Chat={activeChatId:null,activeUserId:null,_typingTimer:null,_replyTimer:null,_liveChatChannel:null,_clearTypingTimer:null,_cleanupChannel(){if(this._liveChatChannel){try{this._liveChatChannel.unsubscribe()}catch{}this._liveChatChannel=null}this._clearTypingTimer&&=(clearTimeout(this._clearTypingTimer),null)},async renderInbox(){this._cleanupChannel();let e=document.getElementById(`page-chat-inbox`);if(!e)return;let t=Storage.getUser(),n=[];if(window.API&&API.isLive){let e=await API.getChats(),t=await API.getCurrentUserId();for(let r of e){let e=r.participant_1===t?r.participant_2:r.participant_1,i=await API.getMessages(r.id),a=i.length>0?i[i.length-1]:null,o=null;a&&(o={text:a.text,senderId:a.sender_id,read:a.read,timestamp:a.created_at}),n.push({id:r.id,participants:[r.participant_1,r.participant_2],messages:o?[o]:[],updatedAt:new Date(r.updated_at).getTime(),otherUserId:e})}}else n=Storage.getChats().filter(e=>e.participants.includes(t.id)).map(e=>{let n=e.participants.find(e=>e!==t.id);return{...e,otherUserId:n}});n.sort((e,t)=>t.updatedAt-e.updatedAt);let r=`
      <div class="chat-inbox">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xl);">
          <h2>Messages</h2>
          <button class="btn btn-primary btn-sm" onclick="App.navigate('explore')">New Chat</button>
        </div>
    `;if(n.length===0)r+=`
        <div class="empty-state">
          <div class="empty-state-icon">💬</div>
          <div class="empty-state-title">No messages yet</div>
          <div class="empty-state-text">Start a conversation with a friend.</div>
        </div>
      `;else{r+=`<div class="chat-list">`;for(let e of n){let n=e.otherUserId,i=Storage.getUserById(n);if(!i&&window.API&&API.isLive){let e=await API.getOrCreateUserProfile(n);e&&(i={id:n,alias:e.username,aliasEmoji:`👤`})}if(!i)continue;let a=e.messages[e.messages.length-1],o=a&&a.senderId!==t.id&&!a.read,s=a?Utils.formatDate(new Date(a.timestamp)):``;r+=`
          <div class="chat-list-item ${o?`unread`:``}" onclick="Chat.openChat('${n}')">
            <div class="chat-list-avatar">${i.aliasEmoji||`👤`}</div>
            <div class="chat-list-content">
              <div class="chat-list-header">
                <span class="chat-list-name">${Utils.escapeHtml(i.alias||`Tea User`)}</span>
                <span class="chat-list-time">${s}</span>
              </div>
              <div class="chat-list-preview">
                ${a?Utils.escapeHtml(a.text):`Say hi!`}
              </div>
            </div>
            ${o?`<div class="chat-unread-dot"></div>`:``}
          </div>
        `}r+=`</div>`}r+=`</div>`,e.innerHTML=r},openChat(e){App.navigate(`chat-thread`,e)},async renderThread(e){let t=document.getElementById(`page-chat-thread`);if(!t)return;this.activeUserId=e;let n=Storage.getUser(),r=Storage.getUserById(e);if(!r&&window.API&&API.isLive){let t=await API.getOrCreateUserProfile(e);t&&(r={id:e,alias:t.username,aliasEmoji:`👤`})}if(!r){t.innerHTML=`<div style="padding:var(--space-xl);text-align:center;">User not found</div>`;return}let i=null,o=[];window.API&&API.isLive?(i=await API.getOrCreateChat(e),i&&(this.activeChatId=i.id,o=(await API.getMessages(i.id)).map(e=>({id:e.id,senderId:e.sender_id,text:e.text,read:e.read,timestamp:new Date(e.created_at).getTime()})),API.markMessagesAsRead(i.id,e),this._liveChatChannel&&this._liveChatChannel.unsubscribe(),this._liveChatChannel=API.subscribeToChatChannel(i.id,t=>{let n=document.getElementById(`page-chat-thread`),a=n&&n.classList.contains(`active`)&&this.activeChatId===i.id;a&&(t.sender_id===e&&API.markMessagesAsRead(i.id,e),this.renderThread(this.activeUserId)),t.sender_id===e&&(document.visibilityState===`hidden`||!a)&&`Notification`in window&&Notification.permission===`granted`&&new Notification(`New message from ${r.alias||`Tea User`}`,{body:t.text||`Sent an attachment`,icon:`/branding/icon-192x192.png`})},t=>{let n=document.getElementById(`page-chat-thread`);if(n&&n.classList.contains(`active`)&&this.activeChatId===i.id&&t.userId===e){let e=document.getElementById(`chat-typing-indicator`);e&&(e.style.opacity=`1`,this._clearTypingTimer&&clearTimeout(this._clearTypingTimer),this._clearTypingTimer=setTimeout(()=>{e.style.opacity=`0`},3e3))}}))):(i=Storage.getChatBetween(n.id,e),i&&(this.activeChatId=i.id,o=i.messages||[],Storage.markChatRead(i.id,n.id)));let s=`
      <div class="chat-thread-container" style="display:flex; flex-direction:column; height:calc(100vh - var(--topbar-height) - var(--bottomnav-height) - 40px);">
        
        <div class="chat-header" style="display:flex; align-items:center; gap:var(--space-md); padding-bottom:var(--space-md); border-bottom:1px solid var(--border-subtle); margin-bottom:var(--space-md);">
          <button class="btn-ghost" onclick="App.navigate('chat-inbox')" style="padding:4px 8px;">←</button>
          <div style="font-size:1.5rem;">${r.aliasEmoji||`👤`}</div>
          <div>
            <div style="font-weight:600;">${Utils.escapeHtml(r.alias||`Tea User`)}</div>
            <div id="chat-typing-indicator" style="font-size:var(--font-size-xs); color:var(--amber); opacity:0; transition:opacity 0.2s;">typing...</div>
          </div>
        </div>

        <div class="chat-messages" id="chat-messages" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:var(--space-sm); padding-right:var(--space-sm);">
    `;o.length===0?s+=`<div style="text-align:center; color:var(--text-muted); margin:auto 0;">This is the beginning of your chat history.</div>`:o.forEach(e=>{let t=e.senderId===n.id,r=t&&e.read?`<span style="font-size:10px; margin-left:4px;">✓✓</span>`:``;s+=`
          <div class="chat-bubble-wrapper ${t?`me`:`them`}" style="display:flex; justify-content:${t?`flex-end`:`flex-start`};">
            <div class="chat-bubble" style="max-width:75%; padding:8px 12px; border-radius:12px; background:${t?`var(--gradient-primary)`:`var(--bg-elevated)`}; color:${t?`#fff`:`var(--text-primary)`};">
              ${Utils.parseText(Utils.escapeHtml(e.text))}
              <div style="text-align:right; font-size:10px; opacity:0.7; margin-top:4px;">
                ${new Date(e.timestamp).toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}
                ${r}
              </div>
            </div>
          </div>
        `}),s+=`
        </div>

        <div id="chat-gif-picker" style="display:none; overflow-x:auto; white-space:nowrap; padding:var(--space-sm); background:var(--bg-card); border-top:1px solid var(--border-subtle); gap:var(--space-sm);">
          <!-- GIFs will be injected here -->
        </div>

        <div class="chat-input-area" style="display:flex; gap:var(--space-sm); margin-top:var(--space-sm); padding-top:var(--space-md); border-top:1px solid var(--border-subtle);">
          <button class="btn-ghost" style="border-radius:var(--radius-full); width:40px; height:40px; padding:0;" onclick="document.getElementById('chat-gif-picker').style.display = document.getElementById('chat-gif-picker').style.display === 'none' ? 'block' : 'none'">GIF</button>
          <input type="text" id="chat-input" placeholder="Message..." style="flex:1; background:var(--bg-input); border:1px solid var(--border-default); padding:8px 16px; border-radius:var(--radius-full); color:var(--text-primary); outline:none;">
          <button class="btn-primary" style="border-radius:var(--radius-full); width:40px; height:40px; display:flex; align-items:center; justify-content:center; padding:0;" onclick="Chat.sendMessage()">↑</button>
        </div>
      </div>
    `,t.innerHTML=s,Z(()=>Promise.resolve().then(()=>(U(),a)).then(e=>{let t=document.getElementById(`chat-gif-picker`);t&&(t.innerHTML=e.REACTION_GIFS.map(e=>`
            <img src="${e}" style="height:60px; border-radius:8px; cursor:pointer; display:inline-block; margin-right:8px;" onclick="document.getElementById('chat-input').value += ' ${e} '; document.getElementById('chat-gif-picker').style.display='none'; document.getElementById('chat-input').focus();">
          `).join(``))}),void 0);let c=document.getElementById(`chat-input`);if(c){c.addEventListener(`keypress`,e=>{e.key===`Enter`&&this.sendMessage()});let e=!1;c.addEventListener(`input`,()=>{!e&&window.API&&API.isLive&&this._liveChatChannel&&(e=!0,API.getCurrentUserId().then(e=>{e&&API.broadcastTyping(this._liveChatChannel,e)}),setTimeout(()=>{e=!1},2e3))})}setTimeout(this.scrollToBottom,50)},scrollToBottom(){let e=document.getElementById(`chat-messages`);e&&(e.scrollTop=e.scrollHeight)},async sendMessage(){let e=document.getElementById(`chat-input`);if(!e)return;let t=e.value.trim();if(t){if(e.value=``,window.API&&API.isLive)await API.sendMessage(this.activeChatId,t);else{let e=Storage.getUser();Storage.sendMessage(this.activeChatId,e.id,t),this._simulateMockReply()}this.renderThread(this.activeUserId)}},_simulateMockReply(){this._typingTimer&&clearTimeout(this._typingTimer),this._replyTimer&&clearTimeout(this._replyTimer),this._typingTimer=setTimeout(()=>{let e=document.getElementById(`chat-typing-indicator`);e&&(e.style.opacity=`1`),this._replyTimer=setTimeout(()=>{e&&(e.style.opacity=`0`);let t=Storage.getChats(),n=t.find(e=>e.id===this.activeChatId);n&&(n.messages.forEach(e=>{e.read=!0}),Storage.saveChats(t));let r=[`Wow that's crazy!`,`I totally agree 😂`,`No way...`,`Spill the rest of the tea 👀`,`Let's talk about it later`,`Facts.`],i=r[Math.floor(Math.random()*r.length)];Storage.sendMessage(this.activeChatId,this.activeUserId,i);let a=document.getElementById(`page-chat-thread`);a&&a.classList.contains(`active`)&&this.activeUserId&&this.renderThread(this.activeUserId)},2e3)},1e3)}}}));function Me(){window.addEventListener(`scroll`,()=>{let e=document.getElementById(`navbar`);e&&e.classList.toggle(`scrolled`,window.scrollY>50)});let e=document.getElementById(`mobile-menu-btn`);e&&e.addEventListener(`click`,()=>{document.getElementById(`mobile-menu`).classList.add(`open`)});let t=document.getElementById(`mobile-menu-close`);t&&t.addEventListener(`click`,n);function n(){let e=document.getElementById(`mobile-menu`);e&&e.classList.remove(`open`)}window.closeMobileMenu=n;let r=new IntersectionObserver(e=>{e.forEach(e=>{e.isIntersecting&&(e.target.style.opacity=`1`,e.target.style.transform=`translateY(0)`)})},{threshold:.1});document.querySelectorAll(`.feature-card, .step, .sample-card, .college-chip`).forEach(e=>{e.style.opacity=`0`,e.style.transform=`translateY(30px)`,e.style.transition=`opacity 0.6s ease, transform 0.6s ease`,r.observe(e)})}var Ne=t((()=>{})),Pe=n((()=>{i(),se(),ce(),le(),ue(),fe(),pe(),he(),ge(),ve(),be(),Se(),De(),Oe(),Ae(),je(),U(),Ne(),window.Chat=Chat,window.Utils=W,window.API=G,window.Storage=K,window.App=q,window.Feed=de,window.Reader=J,window.Explore=me,window.Theme=Y,window.Pages=_e,window.Profile=ye,window.Admin=xe,window.Spill=Ee,window.College=$,window.Notifications=ke,window.MOCK_PAGES=B,window.MOCK_GROUPS=V,window.MOCK_CHANNELS=H,window.CATEGORIES=x,window.DAILY_CHALLENGES=E,window.DEPARTMENTS=b,window.INDIAN_STATES=y,window.REACTIONS=S,document.addEventListener(`DOMContentLoaded`,()=>{Y!==void 0&&Y.init&&Y.init(),Me()})}));export{Pe as t};