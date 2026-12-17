# Flowdesk

Extract the ZIP and open index.html (or Flowdesk.html in the standalone download) in Chrome or Edge for local rules. No account or installation required. For microphone access the local server below may work better. Voice recognition and speech synthesis depend on the browser and may use a remote service. Use approved sample information only.

Choose New and enter one role and action per sentence or line. For example

    Client: Submit brief
    Designer: Draw concepts
    Client: Approve design
    Studio: Deliver files

Try “Insert Legal: Check rights before 3”, “Rename step 1 to Send requirements”, “Connect 3 to 1”, “Disconnect 3 from 1”, “Move 2 to Creative”, or “Show a flowchart”. Select a step to change its next steps, e.g. 4: Approved, 2: Revise. Save JSON to keep editing later. Export SVG for slides. Local parsing uses English patterns, so check inferred roles. Large diagrams and many overlapping routes can require zoom or manual simplification. Start and end are inferred from connectors.

## Optional AI editing

Install Python 3.10 or later and use an organization-approved OpenAI API project with billing and access to a Responses API model supporting structured outputs. Create a key at https://platform.openai.com/api-keys. Never put it into chat, browser code or a shared file. In a terminal opened in the extracted directory, use one of these commands. The prompt hides the key and only sets it in this process.

Windows PowerShell

    py -3 -c "import os,getpass,runpy; os.environ['OPENAI_API_KEY']=getpass.getpass('Key: '); runpy.run_path('server.py',run_name='__main__')"

macOS or Linux

    python3 -c "import os,getpass,runpy; os.environ['OPENAI_API_KEY']=getpass.getpass('Key: '); runpy.run_path('server.py',run_name='__main__')"

Choose OpenAI in the editor. Each AI edit sends your current diagram and new instruction to OpenAI and can incur API charges. The default model is gpt-4.1-mini. Set OPENAI_MODEL in the environment for another compatible model. Only the current request, diagram and any pending clarification are sent. Review edits and use Undo if needed. Close the terminal to stop the server.

If your computer already has OPENAI_API_KEY set, the included launchers use it automatically. Without a key the launchers run local rules only. Browser storage is per address. Save JSON before switching between local file, local server, or preview. This is a personal prototype without enterprise access controls.

## Dictate a rough description

Choose New for a fresh diagram, select Dictate, speak, and press Stop. The editable transcript shows provisional words as the browser recognizes them. Local rules preview the proposed steps separately. Apply commits the changes. Try “So Finance looks over the invoice and then they pay it” followed by “Move step two to Accounting”.

Local rules handle common English phrases and simple references. Use OpenAI mode for less structured stories, corrections and branching. AI interpretation happens only on Apply. The speech service is still provided by your browser. Dictation speed and accuracy vary by device and connection.

## Voice commands and interpretation

Click Dictate and allow microphone access once per listening session. While listening, say “New” on its own to clear the current map, or say “Flowdesk new map”. A reset can be reversed with “Flowdesk undo”. Describe the process and say “Flowdesk apply”. Listening pauses during processing and resumes while the page stays visible. Say “Flowdesk cancel” to clear a draft or “Flowdesk stop” to end listening. If the browser ends the session, press Dictate again. Voice commands only work while the page is listening. The browser can send microphone audio to its speech provider even with on-device text interpretation.

The editor automatically selects On-device AI when your browser already has a compatible built-in language model available. If the download option appears, select it and apply a typed edit first to initialize the browser model. Availability depends on browser version, hardware, storage, language and organizational policies. Use the local server launchers if your browser restricts local files. This mode requires no API key.

OpenAI mode uses the optional server setup above and requires an explicit selection. When either model asks a follow-up, reply and apply again. The pending question and original request accompany the answer while the map stays unchanged. Other chat history stays out of the request. Use New to clear pending context. Local rules work without a model and handle a narrower set of expressions.
