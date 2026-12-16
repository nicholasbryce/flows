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

Choose OpenAI in the editor. Each AI edit sends your current diagram and new instruction to OpenAI and can incur API charges. The default model is gpt-4.1-mini. Set OPENAI_MODEL in the environment for another compatible model. Previous chat messages are not transmitted. Review edits and use Undo if needed. Close the terminal to stop the server.

If your computer already has OPENAI_API_KEY set, the included launchers use it automatically. Without a key the launchers run local rules only. Browser storage is per address. Save JSON before switching between local file, local server, or preview. This is a personal prototype without enterprise access controls.

## Dictate a rough description

Choose New for a fresh diagram, select Dictate, speak, and press Stop. The editable transcript shows provisional words as the browser recognizes them. Local rules preview the proposed steps separately. Apply commits the changes. Try “So Finance looks over the invoice and then they pay it” followed by “Move step two to Accounting”.

Local rules handle common English phrases and simple references. Use OpenAI mode for less structured stories, corrections and branching. AI interpretation happens only on Apply. The speech service is still provided by your browser. Dictation speed and accuracy vary by device and connection.
