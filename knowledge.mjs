// Curated portfolio answers. Each topic supports a follow-up and relevant page links.
export const menu='Choose 1 for current work, 2 for past roles, 3 for projects or 4 for contact. You can also ask a question.'
const facts={
 current:[
  'Yousif is a Forward Deployed AI Engineer at Capgemini. He works with client teams on conversational analytics and the release pipelines that deploy agents to Google Cloud.',
  'He helped build a FastAPI runtime for Google ADK agents and owned the release workflow in Azure DevOps. Ask about Looker or Cloud Run to explore either side.',
  'Python, Google ADK, FastAPI, Looker, Cloud Run, Azure DevOps, YAML and Bash.',
  ['agents','pipeline','capgemini']
 ],
 roles:[
  'Before Capgemini, Yousif built banking automations at Wintrust, created a shipping appointment app at Ocean Network Express and worked on image and language models at Cognizant.',
  'He worked at Ocean Network Express and Cognizant in 2024, interned at Wintrust in 2025 and joined Capgemini in February 2026.',
  'His earlier projects used UiPath, JavaScript, Google Apps Script, Python and PyTorch.',
  ['experience','wintrust','ocean','cognizant']
 ],
 projects:[
  'Try three examples here. Ask follow-up questions about support tickets, take an agent through a cloud release, or book a depot appointment. All three run in your browser with fictional data.',
  'Start with the analytics demo. Ask for tickets by region, follow up with “Only West”, then switch to a daily trend. The query trace shows how the filters carried over.',
  'The original projects used Google ADK, Looker, Azure DevOps, Cloud Run and Google Apps Script. The examples on this site run in JavaScript.',
  ['agents','pipeline','depot']
 ],
 contact:[
  'You can email Yousif at hireyousifkhaleel@gmail.com or connect on LinkedIn. His résumé and GitHub profile are also linked here.',
  'For a project or role, send the team name and a short description of what you’re building to hireyousifkhaleel@gmail.com.',
  null,['email','linkedin','github','resume']
 ],
 agents:[
  'At Capgemini, Yousif helped build a service that takes a user’s question, retrieves the conversation and routes it to a Google ADK agent. The agent uses Looker Conversational Analytics to query business data.',
  'Session handling lets someone ask “What about the West?” without repeating the question. Yousif also added logging around tool calls to help engineers trace delays.',
  'The team used Google ADK with Python and FastAPI. Looker handled conversational analytics.',
  ['agents','capgemini']
 ],
 pipeline:[
  'Yousif owned the release side of an Azure DevOps pipeline and worked with a teammate on the build. It took packaged AI agents and deployed them to Google Cloud Run.',
  'He separated agent definitions from deployment logic. JSON files described the agents and Key Vault held secrets, so the team could reuse the same release steps.',
  'He used Azure DevOps, YAML, Bash, JSON, Key Vault and Google Cloud Run.',
  ['pipeline','capgemini']
 ],
 wintrust:[
  'As a Wintrust Financial intern, Yousif built unattended UiPath automations for banking operations. He worked there from May to September 2025.',
  'He mapped the manual process, documented the workflow design and scheduled production runs in UiPath Orchestrator.',
  'He worked with UiPath Studio, Orchestrator and VB.NET.',
  ['wintrust','experience']
 ],
 depot:[
  'At Ocean Network Express, Yousif built a depot scheduling app. It checked container records and facility rules so people could find a valid appointment before sending a truck.',
  'The app checked facility, date, time and container size. Yousif added cancellation, explained rejected requests by email and ran training sessions.',
  'The booking app used JavaScript, HTML, CSS and Google Apps Script.',
  ['depot','ocean']
 ],
 cognizant:[
  'During his Generative AI externship at Cognizant, Yousif evaluated image recognition models and worked on language modeling.',
  'He compared convolutional neural networks for image recognition, prepared text data and fine-tuned BERT.',
  'He used Python, PyTorch and Hugging Face.',
  ['cognizant','experience']
 ],
 skills:[
  'For AI and backend work Yousif uses Python, FastAPI, Google ADK and Looker. For cloud deployment he uses Azure DevOps, Bash and Google Cloud Run. He has also built tools with UiPath and JavaScript.',
  'His work spans routing agent requests, maintaining sessions, logging tool calls, deploying cloud services and automating business workflows.',
  null,['experience','agents','pipeline']
 ],
 about:[
  'Yousif earned a B.S. in Computer Science with a mathematics minor at Elmhurst University. His work spans shipping, banking automation and client-facing AI engineering.',
  'Outside work he has built a chat app with React and Socket.IO, a map for NOAA weather alerts and this site’s interactive particle studio.',
  null,['about','resume','studio']
 ],
 personal:[
  'His side projects include a real-time chat app, a map that displays NOAA weather alerts and the interactive 3D sculpture you see here.',
  'The chat app uses React and Socket.IO. On this site, a worker projects 3D particles onto a canvas. Open the studio to rotate them and export a wallpaper.',
  null,['studio','about','github']
 ],
 guide:[
  'This guide matches your words to curated answers from Yousif’s public portfolio. It remembers the last topic for follow-ups. There’s no generative model or paid API behind it.',
  'Typed questions stay in this tab. If you choose voice input, your browser may use its own speech recognition service.',
  null,['work']
 ]
}
const patterns=[
 ['guide',/how (?:does|do) (?:this (?:chat|bot|guide|hotline)|you) work|stored|store messages|chatbot|recognition service|privacy|paid api/],
 ['contact',/contact|email|reach (out|him|you|yousif)|hire|hiring|linkedin|git ?hub|get in touch|résumé|resume|\bcv\b|recruit/],
 ['pipeline',/azure|devops|deploy(?:ment|ing|s)?\b|release|cloud run|yaml|bash|key vault|ci ?cd|pipeline|rollback/],
 ['wintrust',/win ?trust|ui ?path|\brpa\b|bank|unattended|automation/],
 ['depot',/ocean|shipping|logistics|depot|appointment|container|schedule|scheduling|truck|apps script/],
 ['cognizant',/cogni[sz]ant|bert|hugging face|pytorch|extern|image recognition|computer vision/],
 ['agents',/looker|conversational|session|analytics|google adk|\badk\b|runtime|routing|latency|tool calls|ai agent|agentic/],
 ['personal',/side project|personal project|weather (?:map|app|alert|reporter|project)|noaa|ychat|socket|particle|sculpture|studio|playground|outside work/],
 ['projects',/projects?|demos?|sample|portfolio|examples?|what (?:has|did) (?:he|yousif|you) (?:build|built)/],
 ['about',/school|colleg|university|education|study|studied|degree|math|elmhurst|about (?:him|yourself|yousif)|background/],
 ['roles',/past|previous|roles|career|timeline|intern|experience|companies|history|worked (?:at|for)/],
 ['skills',/skill|stack|tech|tool|languages?|python|cloud|javascript|react|framework|fastapi|sql|backend/],
 ['current',/cap ?gemini|forward|current|latest|right now|job|employer|client|who (?:is|are)|what (?:does|do) (?:you|he|yousif) do|where (?:does|do)|work at/]
]
export function respond(input,prior){
 const q=input.toLowerCase().trim().replace(/[’']/g,'').replace(/[^a-z0-9é]+/g,' ').trim()
 if(/^(?:menu|repeat|help|options|zero|0|start over)$/.test(q))return {text:menu}
 if(/^(?:thanks?|thank you|hi|hey|hello|hey there)$/.test(q))return {text:'I can help you explore Yousif’s work. '+menu,topic:prior}
 const dial=q.replace(/^(?:number |option )/,'')
 const option={1:'current',one:'current',2:'roles',two:'roles',3:'projects',three:'projects',4:'contact',four:'contact'}
 const stack=/tech stack|skills?|tools?|frameworks?|technolog|programming languages/.test(q)
 const more=/tell me more|what else|more details|details|how did|contribution|ownership|what part|impact/.test(q)
 let topic=Object.hasOwn(option,dial)?option[dial]:patterns.find(([,re])=>re.test(q))?.[0]
 if(stack&&(!topic||['skills','current','roles'].includes(topic)))topic=/cap ?gemini|current/.test(q)?'current':/past/.test(q)?'roles':prior&&facts[prior]?.[2]?prior:'skills'
 if(!topic&&prior&&(more||/there|that one|go on|explain|how|why|more|what did he do/.test(q)))topic=prior
 if(!topic||/salary|compensation|married|\bage\b|birthday|phone number|personal details|home address|where (?:does he|do you) live|health|client name/.test(q))return {text:'I only cover the work and contact details on this site. Try “What did he do at Wintrust?” or “Show me a project.”',topic:prior}
 const [intro,detail,tools,links]=facts[topic]
 return {text:stack&&tools?tools:(more||prior===topic)?detail:intro,links,topic}
}
